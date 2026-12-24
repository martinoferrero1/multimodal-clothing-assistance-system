"use client";

import { garmentProducts } from "@/lib/recommendations";
import { describeLook } from "@/lib/wardrobe";
import Image from "next/image";
import { startTransition, useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Check,
  ImagePlus,
  LoaderCircle,
  MessageCirclePlus,
  Plus,
  Settings2,
  Shirt,
  Sparkles,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/providers/auth-provider";
import { useConversations } from "@/components/providers/conversation-provider";
import { useLocale } from "@/components/providers/locale-provider";
import {
  ApiError,
  getConversation,
  listMessages,
  sendMessage,
  updateConversationSearchPreferences,
  updateConversationStylePreferences,
} from "@/lib/api-client";
import {
  formatPrice,
  formatShortDate,
  formatShortTime,
  getProductImage,
  getProductMeta,
} from "@/lib/format";
import { pluralKey } from "@/lib/i18n";
import type { MessageKey, TranslationParams, Translator } from "@/lib/i18n";
import {
  SEARCH_PRIORITY_OPTIONS,
  formatPriorityFields,
  togglePriorityField,
} from "@/lib/search-preferences";
import { readPreferences } from "@/lib/storage";
import type {
  ChatMessage,
  Conversation,
  FinalResponsePayload,
  SearchPriorityField,
  StylePreferenceDetails,
} from "@/lib/types";
import { AssistantMessageBody } from "./assistant-message-body";

type ChatWorkspaceProps = {
  conversationId: string;
  pieces?: string;
};

type PendingImage = {
  id: string;
  file: File;
  dataUrl: string;
};

type ChatStyleDraft = {
  use_personalized_styles: boolean | null;
  temporary_notes: string;
};

type DisplayError =
  | { key: MessageKey; params?: TranslationParams }
  | { message: string };

const MAX_PENDING_IMAGES = 3;
const MAX_PENDING_IMAGE_BYTES = 4 * 1024 * 1024;
const SUPPORTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

function getRoleOrder(role: string) {
  if (role === "user") {
    return 0;
  }
  if (role === "assistant") {
    return 1;
  }
  return 2;
}

function sortMessagesChronologically(items: ChatMessage[]) {
  return [...items].sort((left, right) => {
    const timeDifference = Date.parse(left.created_at) - Date.parse(right.created_at);
    if (timeDifference !== 0) {
      return timeDifference;
    }

    const roleDifference = getRoleOrder(left.role) - getRoleOrder(right.role);
    if (roleDifference !== 0) {
      return roleDifference;
    }

    return left.id.localeCompare(right.id);
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(String(reader.result)));
    reader.addEventListener("error", () => reject(reader.error));
    reader.readAsDataURL(file);
  });
}

function temporaryStyleDetailsFromNote(note: string): StylePreferenceDetails {
  const cleanNote = note.trim() || null;
  return {
    liked_styles: [],
    disliked_styles: [],
    preferred_colors: [],
    avoided_colors: [],
    preferred_brands: [],
    avoided_brands: [],
    preferred_fits: [],
    occasions: [],
    budget_notes: null,
    sizing_notes: null,
    freeform_notes: cleanNote,
  };
}

function getDisplayError(error: DisplayError, t: Translator) {
  return "key" in error ? t(error.key, error.params) : error.message;
}

export function ChatWorkspace({ conversationId, pieces = "" }: ChatWorkspaceProps) {
  const auth = useAuth();
  const router = useRouter();
  const { language, t } = useLocale();
  const { createConversation, refreshConversations } = useConversations();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const thread = useRef<HTMLDivElement>(null);
  const followLatest = useRef(true);
  const composer = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState(() => conversationId === "new" ? describeLook(pieces, language === "es") : "");
  const [selectedImages, setSelectedImages] = useState<PendingImage[]>([]);
  const [attachmentMenuOpen, setAttachmentMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<DisplayError | null>(null);
  const [chatSettingsOpen, setChatSettingsOpen] = useState(false);
  const [chatPriorityDraft, setChatPriorityDraft] = useState<SearchPriorityField[] | null>(null);
  const [chatStyleDraft, setChatStyleDraft] = useState<ChatStyleDraft>({
    use_personalized_styles: null,
    temporary_notes: "",
  });
  const [savingChatPreferences, setSavingChatPreferences] = useState(false);
  const [chatPreferencesError, setChatPreferencesError] = useState<DisplayError | null>(null);
  const [showRecommendationPanel, setShowRecommendationPanel] = useState(
    () => readPreferences().showRecommendationPanel,
  );
  const [recommendationPanelHidden, setRecommendationPanelHidden] = useState(false);
  const [isLargeScreen, setIsLargeScreen] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 1024px)").matches : false,
  );
  const [outfitModalOpen, setOutfitModalOpen] = useState(false);
  const [selectedOutfitState, setSelectedOutfitState] = useState<{
    messageId: string | null;
    outfitIndex: number;
  }>({
    messageId: null,
    outfitIndex: 0,
  });

  useEffect(() => {
    function syncPreferences() {
      const nextShowRecommendationPanel = readPreferences().showRecommendationPanel;
      setShowRecommendationPanel(nextShowRecommendationPanel);
      if (nextShowRecommendationPanel) {
        setRecommendationPanelHidden(false);
      } else {
        setRecommendationPanelHidden(false);
        setOutfitModalOpen(false);
        setSelectedOutfitState({ messageId: null, outfitIndex: 0 });
      }
      if (nextShowRecommendationPanel && window.matchMedia("(min-width: 1024px)").matches) {
        setOutfitModalOpen(false);
      }
    }

    window.addEventListener("preferences:changed", syncPreferences);
    return () => window.removeEventListener("preferences:changed", syncPreferences);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");

    function syncScreenSize() {
      setIsLargeScreen(mediaQuery.matches);
      if (mediaQuery.matches && readPreferences().showRecommendationPanel) {
        setOutfitModalOpen(false);
      }
    }

    syncScreenSize();
    mediaQuery.addEventListener("change", syncScreenSize);
    return () => mediaQuery.removeEventListener("change", syncScreenSize);
  }, []);

  useEffect(() => {
    async function loadConversation() {
      if (auth.status !== "authenticated") {
        return;
      }

      if (conversationId === "new") {
        setConversation(null);
        setMessages([]);
        setError(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const [currentConversation, currentMessages] = await Promise.all([
          getConversation(conversationId),
          listMessages(conversationId),
        ]);
        setConversation(currentConversation);
        setMessages(sortMessagesChronologically(currentMessages));
      } catch (caughtError) {
        setError(
          caughtError instanceof ApiError && caughtError.hasExternalMessage
            ? { message: caughtError.message }
            : { key: "chat.loadError" },
        );
      } finally {
        setLoading(false);
      }
    }

    void loadConversation();
  }, [auth.status, conversationId]);

  const selectedRecommendationMessage = messages.find(
    (message) =>
      message.id === selectedOutfitState.messageId &&
      (message.final_response_payload?.recommendations.outfits.length ?? 0) > 0,
  );
  const hasValidSelectedOutfit =
    !!selectedRecommendationMessage?.final_response_payload &&
    selectedOutfitState.outfitIndex <
      selectedRecommendationMessage.final_response_payload.recommendations.outfits.length;

  const activeRecommendationMessage =
    hasValidSelectedOutfit ? selectedRecommendationMessage : null;
  const activeRecommendationPayload = activeRecommendationMessage?.final_response_payload ?? null;
  const activeOutfitIndex =
    hasValidSelectedOutfit && activeRecommendationMessage?.id === selectedRecommendationMessage?.id
      ? selectedOutfitState.outfitIndex
      : 0;
  const activeOutfitTitle =
    activeRecommendationPayload?.recommendations.outfits[activeOutfitIndex]?.summary_label ??
    t("chat.outfitDetails");
  const canUseRecommendationPanel = showRecommendationPanel && isLargeScreen &&
    messages.some(message => message.final_response_payload?.recommendations.outfits.length);
  const usesRecommendationPanel = canUseRecommendationPanel && !recommendationPanelHidden;
  const shouldMarkSelectedOutfit = usesRecommendationPanel || outfitModalOpen;
  const userDefaultPriorityFields = auth.user?.search_preferences?.priority_fields ?? [];
  const conversationOverridePriorityFields =
    conversation?.search_preferences?.priority_fields ?? null;
  const effectiveSearchPriorityFields =
    conversationOverridePriorityFields ?? userDefaultPriorityFields;

  useEffect(() => {
    if (!outfitModalOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOutfitModalOpen(false);
        setSelectedOutfitState({ messageId: null, outfitIndex: 0 });
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [outfitModalOpen]);

  useEffect(() => {
    const element = thread.current;
    if (element && followLatest.current) element.scrollTop = element.scrollHeight;
  }, [messages, loading]);

  async function handleSend(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = draft.trim();
    const imagesToSend = selectedImages;
    if ((!trimmed && imagesToSend.length === 0) || auth.status !== "authenticated" || sending || loading || (conversationId !== "new" && !conversation)) {
      return;
    }

    followLatest.current = true;
    setSending(true);
    setError(null);
    setDraft("");
    setSelectedImages([]);

    const displayContent =
      trimmed ||
      (imagesToSend.length === 1
        ? t("chat.searchFromFile", { filename: imagesToSend[0].file.name })
        : t("chat.searchFromImages"));

    const optimisticUserMessage: ChatMessage = {
      id: `pending-user-${Date.now()}`,
      conversation_id: conversation?.id ?? "new",
      role: "user",
      content: displayContent,
      attachments:
        imagesToSend.length > 0
          ? imagesToSend.map((image) => ({
              id: image.id,
              filename: image.file.name,
              content_type: image.file.type,
              data_url: image.dataUrl,
              description: null,
              analysis: null,
            }))
          : null,
      final_response_payload: null,
      workflow_errors: null,
      created_at: new Date().toISOString(),
      pending: true,
    };

    const optimisticAssistantMessage: ChatMessage = {
      id: `pending-assistant-${Date.now()}`,
      conversation_id: conversation?.id ?? "new",
      role: "assistant",
      content: "",
      attachments: null,
      final_response_payload: null,
      workflow_errors: null,
      created_at: new Date().toISOString(),
      pending: true,
    };

    setMessages((current) => [...current, optimisticUserMessage, optimisticAssistantMessage]);

    try {
      let activeConversation = conversation;
      if (!activeConversation) {
        activeConversation = await createConversation(displayContent.slice(0, 60));
        setConversation(activeConversation);
      }

      const response = await sendMessage(
        activeConversation.id,
        trimmed,
        imagesToSend.map((image) => image.file),
      );

      setMessages((current) => {
        const withoutPending = current.filter((message) => !message.pending);
        return sortMessagesChronologically([
          ...withoutPending,
          response.user_message,
          response.assistant_message,
        ]);
      });

      // A sidebar refresh failure must not turn a delivered message into a retry.
      void refreshConversations().catch(() => undefined);

      if (conversationId === "new") {
        startTransition(() => {
          router.replace(`/chat/${activeConversation.id}`);
        });
      }
    } catch (caughtError) {
      setMessages((current) => current.filter((message) => !message.pending));
      setDraft(trimmed);
      setSelectedImages(imagesToSend);
      setError(
        caughtError instanceof ApiError && caughtError.hasExternalMessage
          ? { message: caughtError.message }
          : { key: "chat.sendError" },
      );
    } finally {
      setSending(false);
    }
  }

  function suggest(text: string) {
    if (sending) return;
    setDraft(previous => previous.trim() ? previous.trimEnd() + "\n" + text : text);
    if (outfitModalOpen) handleCloseOutfitModal();
    requestAnimationFrame(() => {
      composer.current?.focus();
      composer.current?.scrollIntoView({ block: "nearest" });
    });
  }

  function handleDraftKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) {
      return;
    }

    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  function handleOpenImagePicker() {
    setAttachmentMenuOpen(false);
    fileInputRef.current?.click();
  }

  async function handleImageSelection(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) {
      return;
    }

    setError(null);
    const remainingSlots = MAX_PENDING_IMAGES - selectedImages.length;
    if (remainingSlots <= 0) {
      setError({
        key: pluralKey(
          language,
          MAX_PENDING_IMAGES,
          "chat.imageLimit.one",
          "chat.imageLimit.other",
        ),
        params: { count: MAX_PENDING_IMAGES },
      });
      return;
    }

    const acceptedFiles = files.slice(0, remainingSlots);
    const pendingImages: PendingImage[] = [];
    for (const file of acceptedFiles) {
      if (!SUPPORTED_IMAGE_TYPES.has(file.type)) {
        setError({ key: "chat.imageTypes" });
        continue;
      }

      if (file.size > MAX_PENDING_IMAGE_BYTES) {
        setError({ key: "chat.imageSize" });
        continue;
      }

      pendingImages.push({
        id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
        file,
        dataUrl: await readFileAsDataUrl(file),
      });
    }

    if (files.length > remainingSlots) {
      setError({
        key: pluralKey(
          language,
          remainingSlots,
          "chat.imagesAttached.one",
          "chat.imagesAttached.other",
        ),
        params: { count: remainingSlots },
      });
    }

    if (pendingImages.length > 0) {
      setSelectedImages((current) => [...current, ...pendingImages]);
    }
  }

  function handleRemoveSelectedImage(imageId: string) {
    setSelectedImages((current) => current.filter((image) => image.id !== imageId));
  }

  function handleSelectOutfit(messageId: string, outfitIndex: number) {
    setSelectedOutfitState({ messageId, outfitIndex });
    if (canUseRecommendationPanel) {
      setRecommendationPanelHidden(false);
      return;
    }

    if (!usesRecommendationPanel) {
      setOutfitModalOpen(true);
    }
  }

  function handleClearOutfitSelection() {
    setSelectedOutfitState({ messageId: null, outfitIndex: 0 });
  }

  function handleCloseOutfitModal() {
    setOutfitModalOpen(false);
    handleClearOutfitSelection();
  }

  function handleHideRecommendationPanel() {
    setRecommendationPanelHidden(true);
    handleClearOutfitSelection();
  }

  function handleOpenChatSettings() {
    setChatPriorityDraft(conversation?.search_preferences?.priority_fields ?? null);
    setChatStyleDraft({
      use_personalized_styles: conversation?.style_preferences?.use_personalized_styles ?? null,
      temporary_notes: conversation?.style_preferences?.temporary.freeform_notes ?? "",
    });
    setChatPreferencesError(null);
    setChatSettingsOpen(true);
  }

  async function handleSaveChatPreferences() {
    if (auth.status !== "authenticated" || savingChatPreferences) {
      return;
    }

    setSavingChatPreferences(true);
    setChatPreferencesError(null);

    try {
      let activeConversation = conversation;
      if (!activeConversation) {
        activeConversation = await createConversation("New conversation");
        setConversation(activeConversation);
      }

      let updatedConversation = await updateConversationSearchPreferences(
        activeConversation.id,
        chatPriorityDraft,
      );
      updatedConversation = await updateConversationStylePreferences(
        activeConversation.id,
        {
          use_personalized_styles: chatStyleDraft.use_personalized_styles,
          temporary: temporaryStyleDetailsFromNote(chatStyleDraft.temporary_notes),
        },
      );
      setConversation(updatedConversation);
      void refreshConversations().catch(() => undefined);
      setChatSettingsOpen(false);

      if (conversationId === "new" && !draft && !selectedImages.length) {
        startTransition(() => {
          router.replace(`/chat/${updatedConversation.id}`);
        });
      }
    } catch (caughtError) {
      setChatPreferencesError(
        caughtError instanceof ApiError && caughtError.hasExternalMessage
          ? { message: caughtError.message }
          : { key: "chat.preferencesError" },
      );
    } finally {
      setSavingChatPreferences(false);
    }
  }

  return (
    <section
      className={`relative grid h-full min-h-0 gap-4 motion-safe:transition-[grid-template-columns,gap] duration-300 ease-out lg:pt-4 ${
        canUseRecommendationPanel
          ? recommendationPanelHidden
            ? "lg:grid-cols-[minmax(0,1fr)_0rem] lg:gap-0 lg:overflow-hidden"
            : "lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-4 lg:overflow-hidden"
          : "grid-cols-1"
      }`}
    >
      <div className="flex h-full min-h-0 min-w-0 flex-col">
        <div
          ref={thread}
          onScroll={({ currentTarget }) => {
            followLatest.current = currentTarget.scrollHeight - currentTarget.scrollTop - currentTarget.clientHeight < 72;
          }}
          className={`thread-fade scroll-muted min-h-0 flex-1 overflow-y-auto px-2 py-6 sm:px-8 ${
            !loading && !error && messages.length === 0
              ? "flex flex-col"
              : ""
          }`}
        >
          {loading ? (
            <div className="flex h-full items-center justify-center">
              <div className="inline-flex items-center gap-3 rounded-full border border-[var(--line)] bg-[var(--surface)] px-5 py-3 text-sm text-[var(--muted)]">
                <LoaderCircle size={16} className="animate-spin" />
                {t("chat.loadingConversation")}
              </div>
            </div>
          ) : null}

          {!loading && !error && messages.length === 0 ? (
            <div className="m-auto w-full max-w-xl motion-safe:animate-rise-in">
              <Sparkles size={24} className="mb-5 text-[var(--accent)]" />
              <h2 className="serif text-4xl leading-tight text-balance">{t("chat.emptyTitle")}</h2>
              <div className="mt-6 divide-y divide-[var(--line)] border-y border-[var(--line)]">
                {(language === "es" ? [
                  "Armá dos looks para una cena informal.",
                  "Quiero combinar jeans con zapatillas blancas.",
                  "Necesito un look de oficina para un día de calor.",
                ] : [
                  "Build two outfits for a casual dinner.",
                  "Help me style jeans with white sneakers.",
                  "I need an office outfit for a hot day.",
                ]).map(idea => (
                  <button key={idea} className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm text-[var(--muted)] hover:text-[var(--accent)]" onClick={() => suggest(idea)}>
                    {idea}<Plus size={16} className="shrink-0"/>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {!loading && messages.length > 0 ? (
            <div className="mx-auto w-full max-w-4xl space-y-8">
              <div className="flex justify-center">
                <span className="text-xs text-[var(--muted)]">
                  {formatShortDate(messages[messages.length - 1].created_at, language)}
                </span>
              </div>

              {messages.map((message) => {
                const isUser = message.role === "user";

                return (
                  <div
                    key={message.id}
                    className={`animate-rise-in flex w-full ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={
                        isUser
                          ? "max-w-[78%] rounded-[1.6rem] bg-[var(--surface-highest)] px-5 py-4 text-[var(--text)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]"
                          : "w-full text-[var(--text)]"
                      }
                    >
                      {isUser ? (
                        <div className="mb-3 flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.26em] opacity-70">
                          <span> {t("common.you")} </span>
                          <span>{formatShortTime(message.created_at, language)}</span>
                        </div>
                      ) : null}

                      {isUser ? (
                        message.attachments?.length ? (
                          <div className="mb-3 grid max-w-md grid-cols-2 gap-2">
                            {message.attachments.map((attachment) => (
                              <Image
                                key={attachment.id}
                                alt={attachment.filename}
                                className="aspect-square rounded-[1rem] object-cover"
                                src={attachment.data_url}
                                width={220}
                                height={220}
                                unoptimized
                              />
                            ))}
                          </div>
                        ) : null
                      ) : null}

                      {isUser ? (
                        <p className="whitespace-pre-wrap text-sm leading-7">
                          {message.content}
                        </p>
                      ) : (
                        <AssistantMessageBody
                          message={message}
                          activeRecommendationMessageId={
                            shouldMarkSelectedOutfit
                              ? activeRecommendationMessage?.id ?? null
                              : null
                          }
                          activeOutfitIndex={activeOutfitIndex}
                          onSelectOutfit={handleSelectOutfit}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>

        <form
          className="shrink-0 pt-2 sm:px-8 sm:pb-5"
          onSubmit={handleSend}
        >
          {!loading && error ? (
            <div role="alert" className="mx-auto mb-2 max-h-28 w-full max-w-4xl overflow-y-auto rounded-xl border border-[var(--danger-line)] bg-[var(--danger-surface)] px-5 py-4 text-sm text-[var(--danger)]">
              {getDisplayError(error, t)}
            </div>
          ) : null}

          <div className="mx-auto w-full max-w-4xl rounded-[1.4rem] border border-[var(--line)] bg-[var(--surface)] p-2 focus-within:border-[var(--accent)] sm:p-3">
            {selectedImages.length > 0 ? (
              <div className="mb-3 flex flex-wrap gap-2 px-1">
                {selectedImages.map((image) => (
                  <div
                    key={image.id}
                    className="relative h-20 w-20 overflow-hidden rounded-[1rem] border border-[var(--line)] bg-[var(--surface-high)]"
                  >
                    <Image
                      alt={image.file.name}
                      className="h-full w-full object-cover"
                      src={image.dataUrl}
                      width={160}
                      height={160}
                      unoptimized
                    />
                    <button
                      className="absolute right-1 top-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-black/90"
                      type="button"
                      aria-label={t("chat.removeAttachment", { filename: image.file.name })}
                      onClick={() => handleRemoveSelectedImage(image.id)}
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
            <div className="flex flex-wrap items-end gap-1 sm:flex-nowrap sm:gap-3">
              <div className="relative">
                <button
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)] transition hover:text-[var(--text)]"
                  type="button"
                  disabled={sending}
                  onClick={() => setAttachmentMenuOpen((open) => !open)}
                  aria-label={t("chat.openAttachmentActions")}
                  aria-expanded={attachmentMenuOpen}
                >
                  <Plus size={18} />
                </button>

                {attachmentMenuOpen ? (
                  <div className="floating-shadow absolute bottom-14 left-0 z-30 w-56 rounded-lg border border-[var(--line-strong)] bg-[var(--surface-high)] p-2 backdrop-blur">
                    <button
                      className="flex w-full items-center gap-3 rounded-[0.5rem] px-3 py-3 text-left text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--accent-soft)]"
                      type="button"
                      onClick={handleOpenImagePicker}
                    >
                      <ImagePlus size={17} />
                      {t("chat.uploadImage")}
                    </button>
                    <button
                      className="flex w-full items-center gap-3 rounded-[0.5rem] px-3 py-3 text-left text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--accent-soft)]"
                      type="button"
                      onClick={() => {
                        setAttachmentMenuOpen(false);
                        router.push("/chat/new");
                      }}
                    >
                      <MessageCirclePlus size={17} />
                      {t("sidebar.newConversation")}
                    </button>
                  </div>
                ) : null}
              </div>
              <input
                ref={fileInputRef}
                className="hidden"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                multiple
                onChange={handleImageSelection}
              />
              <button
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)] transition hover:text-[var(--text)]"
                type="button"
                disabled={sending}
                onClick={handleOpenChatSettings}
                aria-label={t("chat.searchPreferences")}
              >
                <Settings2 size={18} />
              </button>

              <textarea
                ref={composer}
                aria-label={t("chat.messagePlaceholder")}
                readOnly={sending}
                className="order-first max-h-[min(25dvh,10rem)] min-h-11 min-w-0 basis-full resize-none bg-transparent px-2 py-2 text-base leading-6 [field-sizing:content] sm:order-none sm:min-h-[52px] sm:flex-1 sm:py-3 sm:text-sm sm:leading-7 outline-none placeholder:text-[var(--muted)]"
                placeholder={t("chat.messagePlaceholder")}
                rows={Math.min(5, Math.max(1, draft.split("\n").length, Math.ceil(draft.length / 54)))}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={handleDraftKeyDown}
              />

              <button
                className="ml-auto inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)] transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={loading || sending || (!draft.trim() && selectedImages.length === 0)}
                type="submit"
                aria-label={t("chat.sendMessage")}
              >
                {sending ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <ArrowUp size={18} />
                )}
              </button>
            </div>
          </div>
        </form>
      </div>

      {canUseRecommendationPanel && recommendationPanelHidden ? (
        <button
          className="surface-recommendation absolute right-0 top-4 hidden items-center gap-2 rounded-lg border border-[var(--line)] px-3 py-2 text-xs font-semibold text-[var(--muted)] shadow-[0_14px_32px_rgba(0,0,0,0.12)] transition hover:text-[var(--text)] lg:inline-flex"
          type="button"
          onClick={() => setRecommendationPanelHidden(false)}
        >
          <Shirt size={15} />
          {t("chat.viewOutfits")}
        </button>
      ) : null}

      {canUseRecommendationPanel ? (
        <aside
          className={`surface-recommendation hairline hidden min-h-[75vh] w-full min-w-0 flex-col rounded-xl transition-[opacity,transform,filter] duration-300 ease-out lg:flex lg:h-full lg:min-h-0 lg:overflow-hidden ${
            recommendationPanelHidden
              ? "pointer-events-none translate-x-3 opacity-0 blur-[1px]"
              : "translate-x-0 opacity-100 blur-0"
          }`}
          inert={recommendationPanelHidden}
          aria-hidden={recommendationPanelHidden}
        >
          <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] px-6 py-5">
            <h3 className="min-w-0 truncate text-base font-semibold capitalize text-[var(--text)]">
              {activeRecommendationPayload ? activeOutfitTitle : t("chat.recommendations")}
            </h3>
            <button
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-[var(--muted)] transition hover:text-[var(--text)]"
              type="button"
              aria-label={t("chat.hideRecommendationPanel")}
              onClick={handleHideRecommendationPanel}
            >
              <X size={16} />
            </button>
          </div>

          <div className="scroll-modal min-h-0 flex-1 space-y-6 overflow-y-auto p-6">
            {!activeRecommendationPayload ||
            activeRecommendationPayload.recommendations.outfits.length === 0 ? (
              <div className="border-y border-dashed border-[var(--line-strong)] py-5 text-sm leading-7 text-[var(--muted)]">
                {t("chat.selectOutfit")}
              </div>
            ) : (
              <>
                <div className="flex justify-center">
                  <button
                    className="rounded-lg bg-[var(--text)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] shadow-[0_10px_24px_rgba(0,0,0,0.16)] transition hover:opacity-90"
                    type="button"
                    onClick={handleClearOutfitSelection}
                  >
                    {t("common.clear")}
                  </button>
                </div>
                <RecommendationContent
                  key={selectedOutfitState.messageId + "-" + activeOutfitIndex}
                  suggest={suggest}
                  sending={sending}
                  payload={activeRecommendationPayload}
                  selectedOutfitIndex={activeOutfitIndex}
                />
              </>
            )}
          </div>
        </aside>
      ) : null}

      {outfitModalOpen && activeRecommendationPayload ? (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 sm:p-6">
          <button
            className="absolute inset-0 cursor-default"
            type="button"
            tabIndex={-1}
            aria-label={t("chat.closeOutfitViewer")}
            onClick={handleCloseOutfitModal}
          />
          <div
            className="modal-shell relative z-10 flex max-h-[calc(100dvh-2rem)] w-full max-w-xl flex-col overflow-hidden rounded-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="outfit-dialog-title"
          >
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--line)] px-5 py-4 sm:px-6">
              <h3 id="outfit-dialog-title" className="text-base font-semibold capitalize text-[var(--text)]">{activeOutfitTitle}</h3>
              <button
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-[var(--muted)] transition hover:text-[var(--text)]"
                type="button"
                autoFocus
                aria-label={t("chat.closeOutfitViewer")}
                onClick={handleCloseOutfitModal}
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body scroll-modal min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              <RecommendationContent
                  key={selectedOutfitState.messageId + "-" + activeOutfitIndex}
                  suggest={suggest}
                  sending={sending}
                payload={activeRecommendationPayload}
                selectedOutfitIndex={activeOutfitIndex}
              />
            </div>
          </div>
        </div>
      ) : null}

      {chatSettingsOpen ? (
        <ChatSearchPreferencesModal
          draftPriorityFields={chatPriorityDraft}
          effectivePriorityFields={effectiveSearchPriorityFields}
          styleDraft={chatStyleDraft}
          error={chatPreferencesError}
          saving={savingChatPreferences}
          onClose={() => setChatSettingsOpen(false)}
          onDraftChange={setChatPriorityDraft}
          onStyleDraftChange={setChatStyleDraft}
          onSave={handleSaveChatPreferences}
        />
      ) : null}
    </section>
  );
}

type ChatSearchPreferencesModalProps = {
  draftPriorityFields: SearchPriorityField[] | null;
  effectivePriorityFields: SearchPriorityField[];
  styleDraft: ChatStyleDraft;
  error: DisplayError | null;
  saving: boolean;
  onClose: () => void;
  onDraftChange: (fields: SearchPriorityField[] | null) => void;
  onStyleDraftChange: (draft: ChatStyleDraft) => void;
  onSave: () => void;
};

function ChatSearchPreferencesModal({
  draftPriorityFields,
  effectivePriorityFields,
  styleDraft,
  error,
  saving,
  onClose,
  onDraftChange,
  onStyleDraftChange,
  onSave,
}: ChatSearchPreferencesModalProps) {
  const { language, t } = useLocale();
  const usesCustomPriorities = draftPriorityFields !== null;
  const visiblePriorityFields = draftPriorityFields ?? effectivePriorityFields;

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function handleToggleField(field: SearchPriorityField) {
    const baseFields = draftPriorityFields ?? effectivePriorityFields;
    onDraftChange(togglePriorityField(baseFields, field));
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4 sm:p-6">
      <button
        className="absolute inset-0 cursor-default"
        type="button"
        tabIndex={-1}
        aria-label={t("chat.closeSearchPreferences")}
        onClick={onClose}
      />
      <div
        className="modal-shell relative z-10 flex h-[min(42rem,calc(100dvh-2rem))] w-full max-w-2xl flex-col overflow-hidden rounded-xl sm:h-[min(42rem,calc(100dvh-3rem))]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-preferences-dialog-title"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[var(--line)] px-5 py-4 sm:px-6">
          <div>
            <h3
              id="chat-preferences-dialog-title"
              className="serif text-2xl leading-none sm:text-3xl"
            >
              {t("chat.configurePreferences")}
            </h3>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {t("chat.preferencesDescription")}
            </p>
          </div>
          <button
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-[var(--muted)] transition hover:text-[var(--text)]"
            type="button"
            autoFocus
            aria-label={t("chat.closeSearchPreferences")}
            onClick={onClose}
          >
            <X size={17} />
          </button>
        </div>

        <div className="modal-body scroll-modal min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          <section>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
              {t("chat.searchBehavior")}
            </p>
            <div className="mt-3 grid grid-cols-2 rounded-lg border border-[var(--line)] bg-[var(--surface-low)] p-1">
              <button
                className={`option-row px-3 py-3 text-sm font-semibold ${
                  !usesCustomPriorities
                    ? "bg-[var(--text)] text-[var(--accent-ink)]"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
                type="button"
                onClick={() => onDraftChange(null)}
              >
                {t("chat.inheritGeneral")}
              </button>
              <button
                className={`option-row px-3 py-3 text-sm font-semibold ${
                  usesCustomPriorities
                    ? "bg-[var(--text)] text-[var(--accent-ink)]"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
                type="button"
                onClick={() => onDraftChange([...effectivePriorityFields])}
              >
                {t("chat.customize")}
              </button>
            </div>

            <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
              {t(usesCustomPriorities ? "chat.customPriorities" : "chat.inheritedPriorities", {
                priorities: formatPriorityFields(visiblePriorityFields, language, t),
              })}
            </p>

            {usesCustomPriorities ? (
              <div className="mt-4 grid gap-x-4 sm:grid-cols-2">
                {SEARCH_PRIORITY_OPTIONS.map((option) => {
                  const checked = visiblePriorityFields.includes(option.field);

                  return (
                    <button
                      key={option.field}
                      className={`option-row flex min-h-[5rem] items-start gap-3 border-b px-2 py-3 text-left ${
                        checked
                          ? "border-[rgba(208,188,255,0.42)] bg-[var(--accent-soft)]"
                          : "border-[var(--line)] hover:bg-[var(--surface)]"
                      }`}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => handleToggleField(option.field)}
                    >
                      <span
                        className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                          checked
                            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                            : "border-[var(--line-strong)] bg-[var(--surface-high)] text-transparent"
                        }`}
                      >
                        <Check size={14} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-[var(--text)]">
                          {t(option.labelKey)}
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-[var(--muted)]">
                          {t(option.descriptionKey)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </section>

          <section className="mt-7 border-t border-[var(--line)] pt-6">
            <p className="text-sm font-semibold text-[var(--text)]">
              {t("chat.personalizedStyles")}
            </p>
            <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
              {t("chat.personalizedStylesDescription")}
            </p>
            <div className="mt-4 grid grid-cols-3 rounded-lg border border-[var(--line)] bg-[var(--surface-low)] p-1">
              {[
                { labelKey: "chat.styleModeInherit" as const, value: null },
                { labelKey: "chat.styleModeUse" as const, value: true },
                { labelKey: "chat.styleModeIgnore" as const, value: false },
              ].map((option) => (
                <button
                  key={option.labelKey}
                  className={`option-row px-3 py-3 text-sm font-semibold ${
                    styleDraft.use_personalized_styles === option.value
                      ? "bg-[var(--text)] text-[var(--accent-ink)]"
                      : "text-[var(--muted)] hover:text-[var(--text)]"
                  }`}
                  type="button"
                  onClick={() =>
                    onStyleDraftChange({
                      ...styleDraft,
                      use_personalized_styles: option.value,
                    })
                  }
                >
                  {t(option.labelKey)}
                </button>
              ))}
            </div>
            <label className="mt-4 block">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                {t("chat.temporaryStyleNotes")}
              </span>
              <textarea
                className="mt-2 min-h-[5rem] w-full resize-none rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-3 text-sm leading-6 outline-none transition focus:border-[var(--accent)]"
                placeholder={t("chat.temporaryStylePlaceholder")}
                value={styleDraft.temporary_notes}
                onChange={(event) =>
                  onStyleDraftChange({
                    ...styleDraft,
                    temporary_notes: event.target.value,
                  })
                }
              />
            </label>
          </section>

          {error ? (
            <p className="mt-4 rounded-lg border border-[var(--danger-line)] bg-[var(--danger-surface)] px-3 py-2 text-sm text-[var(--danger)]">
              {getDisplayError(error, t)}
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 justify-end gap-3 border-t border-[var(--line)] px-5 py-4 sm:px-6">
          <button
            className="inline-flex h-11 items-center justify-center rounded-lg border border-[var(--line)] px-5 text-sm font-semibold text-[var(--muted)] transition hover:bg-[var(--surface-high)] hover:text-[var(--text)]"
            type="button"
            onClick={onClose}
          >
            {t("common.cancel")}
          </button>
          <button
            className="inline-flex h-11 items-center justify-center rounded-lg bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
            type="button"
            disabled={saving}
            onClick={onSave}
          >
            {saving ? t("chat.saving") : t("common.save")}
          </button>
        </div>
      </div>
    </div>
  );
}

function RecommendationContent({
  suggest,
  sending,
  payload,
  selectedOutfitIndex,
}: {
  suggest: (text: string) => void;
  sending: boolean;
  payload: FinalResponsePayload;
  selectedOutfitIndex: number;
}) {
  const { language, t } = useLocale();
  const [indices, setIndices] = useState<Record<number, number>>({});
  const outfits = payload.recommendations.outfits;
  const selectedOutfit = outfits[selectedOutfitIndex] ?? outfits[0];

  if (!selectedOutfit) {
    return null;
  }

  const choices = selectedOutfit.items.map((item, index) => {
    const products = garmentProducts(item);
    return { products, current: products[indices[index] ?? 0] ?? null };
  });
  const names = choices.map(({ current }, i) => current?.product_display_name || selectedOutfit.items[i].summary_label);
  return (
    <article>
      <div className="divide-y divide-[var(--line)] border-b border-[var(--line)]">
        {selectedOutfit.items.map((item, itemIndex) => {
          const { products, current } = choices[itemIndex];
          const image = getProductImage(current);

          return (
            <article
              key={`${selectedOutfit.summary_label}-${itemIndex}`}
              className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 py-4"
            >
              {image ? (
                <Image
                  alt={
                    current?.product_display_name || item.summary_label
                  }
                  className="aspect-[4/5] w-full rounded-lg object-cover"
                  src={image}
                  width={280}
                  height={350}
                />
              ) : (
                <div className="flex aspect-[4/5] items-center justify-center rounded-lg bg-[var(--surface-high)] text-center text-[11px] text-[var(--muted)]">
                  {t("common.noImage")}
                </div>
              )}

              <div className="min-w-0">
                <p className="mt-1 line-clamp-2 text-sm leading-6 text-[var(--muted)]">
                  {current?.product_display_name ||
                    t("product.noPreciseMatch")}
                </p>
                <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
                  {getProductMeta(
                    current,
                    t("product.noPreciseMatch"),
                    t("product.curatedSelection"),
                  )}
                </p>
                {current?.price !== null &&
                current?.price !== undefined ? (
                  <div className="mt-3 text-xs font-semibold text-[var(--text)]">
                    {formatPrice(current.price, language)}
                  </div>
                ) : null}
                {products.length > 1 && (
                  <button type="button" className="mt-2 min-h-10 text-left text-xs font-semibold underline underline-offset-4"
                    onClick={() => setIndices(prev => ({...prev, [itemIndex]: ((prev[itemIndex] ?? 0) + 1) % products.length}))}>
                    {language === "es" ? "Cambiar prenda" : "Swap piece"} · {(indices[itemIndex] ?? 0) + 1}/{products.length}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {(language === "es" ? [
          ["Más casual", "Hacé una versión más casual de este look"],
          ["Más formal", "Hacé una versión más formal de este look"],
        ] : [
          ["More casual", "Make this outfit more casual"],
          ["More formal", "Make this outfit more formal"],
        ]).map(([label, prompt]) => (
          <button type="button" key={label} disabled={sending} onClick={() => suggest(prompt + " — " + names.join(", ") + ".")}
            className="min-h-11 rounded-full border border-[var(--line-strong)] px-3 text-sm hover:bg-[var(--accent-soft)] disabled:opacity-60">{label}</button>
        ))}
      </div>
    </article>
  );
}
