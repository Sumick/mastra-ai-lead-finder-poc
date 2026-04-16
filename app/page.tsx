import { ChatUI } from "@/components/ChatUI";
import { KanbanBoard } from "@/components/KanbanBoard";

export default function Home() {
  return (
    <div className="flex h-screen overflow-hidden">
      <div className="w-[70%] min-w-0 overflow-hidden">
        <KanbanBoard />
      </div>
      <div className="w-[30%] min-w-0 overflow-hidden">
        <ChatUI />
      </div>
    </div>
  );
}
