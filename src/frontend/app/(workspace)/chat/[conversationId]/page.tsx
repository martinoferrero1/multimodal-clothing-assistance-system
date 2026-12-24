import { ChatWorkspace } from "@/components/chat/chat-workspace";

export default async function ChatPage({
  params,
  searchParams,
}: {
  searchParams: Promise<{ pieces?: string }>;
  params: Promise<{ conversationId: string }>;
}) {
  const { conversationId } = await params;

  const { pieces } = await searchParams;
  return <ChatWorkspace key={conversationId} conversationId={conversationId} pieces={typeof pieces === "string" ? pieces : ""} />;
}
