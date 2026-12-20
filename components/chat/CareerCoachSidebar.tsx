"use client";

import Link from "next/link";
import { Clock3, Ellipsis, House, LoaderCircle, LogOut, Pin, Plus, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { createClient } from "@/lib/supabase/client";

type ChatSummary = {
  id: string;
  title: string;
  isPinned: boolean;
  updatedAt: string;
};

type ChatsResponse = {
  chats: ChatSummary[];
  nextCursor: string | null;
};

const recentChatsStore: {
  cache: ChatsResponse | null;
  request: Promise<ChatsResponse> | null;
} = { cache: null, request: null };

function getRecentChatsOnce() {
  if (recentChatsStore.cache) return Promise.resolve(recentChatsStore.cache);
  recentChatsStore.request ??= fetch("/api/chats?limit=20", { cache: "no-store" }).then(async (response) => {
    if (!response.ok) throw new Error("Failed to load chats");
    return response.json() as Promise<ChatsResponse>;
  }).finally(() => {
    recentChatsStore.request = null;
  });
  return recentChatsStore.request;
}

function updateRecentChatsCache(updater: (current: ChatsResponse | null) => ChatsResponse | null) {
  recentChatsStore.cache = updater(recentChatsStore.cache);
}

type CareerCoachSidebarProps = {
  activeChatId?: string;
  isOpen: boolean;
  onClose: () => void;
};

type ChatMenu = {
  chatId: string;
  trigger: HTMLButtonElement;
  left: number;
  top: number;
  width: number;
  opensUp: boolean;
};

function sortChats(chats: ChatSummary[]) {
  return [...chats].sort((first, second) => {
    const pinnedOrder = Number(second.isPinned) - Number(first.isPinned);
    if (pinnedOrder !== 0) return pinnedOrder;
    return Date.parse(second.updatedAt) - Date.parse(first.updatedAt);
  });
}

export function CareerCoachSidebar({ activeChatId, isOpen, onClose }: CareerCoachSidebarProps) {
  const router = useRouter();
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [hasMore, setHasMore] = useState(true);
  const [actionError, setActionError] = useState("");
  const [actionChatId, setActionChatId] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState<ChatMenu | null>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const cursorRef = useRef<string | null>(null);
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(true);

  function toggleMenu(event: ReactMouseEvent<HTMLButtonElement>, chatId: string) {
    if (openMenu?.chatId === chatId) {
      setOpenMenu(null);
      return;
    }

    const trigger = event.currentTarget;
    const bounds = trigger.getBoundingClientRect();
    const navBounds = sidebarRef.current?.getBoundingClientRect();
    const width = Math.min(208, (navBounds?.width ?? window.innerWidth) - 24);
    const opensUp = window.innerHeight - bounds.bottom < 104;

    setOpenMenu({
      chatId,
      trigger,
      width,
      left: Math.max((navBounds?.left ?? 0) + 12, bounds.right - width),
      top: opensUp ? bounds.top - 4 : bounds.bottom + 4,
      opensUp,
    });
  }

  function closeMenuAndRestoreFocus() {
    openMenu?.trigger.focus();
    setOpenMenu(null);
  }

  function closeSidebar() {
    setOpenMenu(null);
    onClose();
  }

  async function signOut() {
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  }

  useEffect(() => {
    let cancelled = false;

    async function loadInitialChats() {
      try {
        const result = await getRecentChatsOnce();
        updateRecentChatsCache(() => result);

        if (!cancelled) {
          setChats(result.chats);
          cursorRef.current = result.nextCursor;
          hasMoreRef.current = Boolean(result.nextCursor);
          setHasMore(Boolean(result.nextCursor));
        }
      } catch (error) {
        if (!cancelled) setLoadError(error instanceof Error ? error.message : "Failed to load recent chats");
        console.error("Failed to load recent chats:", error);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadInitialChats();
    return () => {
      cancelled = true;
    };
  }, []);

  async function togglePin(chat: ChatSummary) {
    setActionChatId(chat.id);
    setActionError("");

    try {
      const response = await fetch(`/api/chats/${chat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPinned: !chat.isPinned }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.error || "Failed to update chat");

      setChats((currentChats) => sortChats(currentChats.map((currentChat) => currentChat.id === chat.id ? { ...currentChat, isPinned: !chat.isPinned } : currentChat)));
      updateRecentChatsCache((cache) => cache ? { ...cache, chats: cache.chats.map((cachedChat) => cachedChat.id === chat.id ? { ...cachedChat, isPinned: !chat.isPinned } : cachedChat) } : cache);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Failed to update chat");
    } finally {
      setActionChatId(null);
    }
  }

  async function deleteChat(chat: ChatSummary) {
    setActionChatId(chat.id);
    setActionError("");

    try {
      const response = await fetch(`/api/chats/${chat.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to delete chat");
      setChats((currentChats) => currentChats.filter((currentChat) => currentChat.id !== chat.id));
      updateRecentChatsCache((cache) => cache ? { ...cache, chats: cache.chats.filter((cachedChat) => cachedChat.id !== chat.id) } : cache);
      if (chat.id === activeChatId) router.push("/chat");
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Failed to delete chat");
    } finally {
      setActionChatId(null);
    }
  }

  useEffect(() => {
    const sidebar = sidebarRef.current;
    if (!sidebar) return;
    const scrollContainer = sidebar;

    async function loadMoreChats() {
      if (loadingRef.current || !hasMoreRef.current || !cursorRef.current) return;

      loadingRef.current = true;
      try {
        const response = await fetch(`/api/chats?limit=20&cursor=${encodeURIComponent(cursorRef.current)}`, { cache: "no-store" });
        if (!response.ok) throw new Error("Failed to load more chats");
        const result: ChatsResponse = await response.json();

        setChats((currentChats) => {
          const existingIds = new Set(currentChats.map((chat) => chat.id));
          return [...currentChats, ...result.chats.filter((chat) => !existingIds.has(chat.id))];
        });
        updateRecentChatsCache((cache) => cache ? { chats: [...cache.chats, ...result.chats], nextCursor: result.nextCursor } : cache);
        cursorRef.current = result.nextCursor;
        hasMoreRef.current = Boolean(result.nextCursor);
        setHasMore(Boolean(result.nextCursor));
      } catch (error) {
        console.error("Failed to load more chats:", error);
      } finally {
        loadingRef.current = false;
      }
    }

    function handleScroll() {
      setOpenMenu(null);
      const distanceFromBottom = scrollContainer.scrollHeight - scrollContainer.scrollTop - scrollContainer.clientHeight;
      if (distanceFromBottom < 160) void loadMoreChats();
    }

    scrollContainer.addEventListener("scroll", handleScroll, { passive: true });
    return () => scrollContainer.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    function handleChatCreated(event: Event) {
      const customEvent = event as CustomEvent<ChatSummary>;
      setChats((currentChats) => sortChats([
        customEvent.detail,
        ...currentChats.filter((chat) => chat.id !== customEvent.detail.id),
      ]));
      updateRecentChatsCache((cache) => cache
        ? { ...cache, chats: sortChats([customEvent.detail, ...cache.chats.filter((chat) => chat.id !== customEvent.detail.id)]) }
        : { chats: [customEvent.detail], nextCursor: null });
    }

    window.addEventListener("career-chat-created", handleChatCreated);
    return () => window.removeEventListener("career-chat-created", handleChatCreated);
  }, []);

  useEffect(() => {
    function closeMenu(event: Event) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("[data-chat-menu-trigger]") || target.closest("[data-chat-menu]")) return;
      setOpenMenu(null);
    }

    document.addEventListener("mousedown", closeMenu);
    document.addEventListener("focusin", closeMenu);
    function closeOnResize() { setOpenMenu(null); }
    window.addEventListener("resize", closeOnResize);
    return () => {
      document.removeEventListener("mousedown", closeMenu);
      document.removeEventListener("focusin", closeMenu);
      window.removeEventListener("resize", closeOnResize);
    };
  }, []);

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (openMenu) {
        openMenu.trigger.focus();
        setOpenMenu(null);
      } else if (isOpen) {
        onClose();
      }
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isOpen, onClose, openMenu]);

  const orderedChats = sortChats(chats);

  return (
    <>
      {isOpen && <button type="button" aria-label="Close conversations" onClick={closeSidebar} className="fixed inset-0 z-30 bg-[#0b1930]/60 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 w-72 max-w-[85vw] shrink-0 flex-col bg-[#0b1930] text-[#f7f8f6] lg:static lg:max-w-none ${isOpen ? "flex" : "hidden lg:flex"}`} aria-label="Conversation navigation">
        <div className="flex min-h-16 items-center justify-between border-b border-white/15! px-5">
          <Link href="/" className="flex items-center gap-3 text-sm font-bold tracking-tight"><span className="grid h-9 w-9 place-items-center border-2 border-[#f3ca35]! font-mono text-[10px] text-[#f3ca35]">CC</span>Career Coach</Link>
          <button type="button" onClick={closeSidebar} aria-label="Close conversations" className="grid h-10 w-10 place-items-center text-[#c1ccdc] hover:bg-white/10 lg:hidden"><X size={20} /></button>
        </div>
        <div className="px-4 pt-5 pb-4">
          <Link href="/chat" onClick={closeSidebar} className="flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#f3ca35] px-4 text-sm font-bold text-[#0b1930] transition hover:bg-[#ffe27a]"><Plus size={18} /> New chat</Link>
        </div>
        {actionError && <p role="alert" className="mx-4 mb-2 border border-[#f19b78] p-2 text-xs text-[#ffd5c5]">{actionError}</p>}
        <nav ref={sidebarRef} aria-label="Recent conversations" className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
          {isLoading ? <p className="flex items-center gap-2 px-2 py-3 text-xs text-[#c1ccdc]"><LoaderCircle size={14} className="animate-spin" /> Loading conversations</p> : loadError ? <div role="alert" className="p-3 text-xs text-[#ffd5c5]">{loadError}<button type="button" onClick={() => window.location.reload()} className="mt-2 block font-semibold underline">Try again</button></div> : chats.length ? orderedChats.map((chat, index) => (
            <Fragment key={chat.id}>
              {orderedChats[index - 1]?.isPinned !== chat.isPinned && (
                <h2 className="flex items-center gap-2 px-3 pt-4 pb-2 text-xs font-semibold text-[#a8b9d0]">
                  {chat.isPinned ? <Pin size={14} aria-hidden="true" /> : <Clock3 size={14} aria-hidden="true" />}
                  {chat.isPinned ? "Pinned" : "Recent chats"}
                </h2>
              )}
              <div className={chat.id === activeChatId ? "rounded-md bg-white/15" : "rounded-md hover:bg-white/10"}>
              <div className="group flex min-w-0 items-center gap-1 pl-3 pr-1">
                <Link href={`/chat/${chat.id}`} title={chat.title} onClick={closeSidebar} aria-current={chat.id === activeChatId ? "page" : undefined} className={`flex min-w-0 flex-1 items-center gap-2 py-2.5 text-sm ${chat.id === activeChatId ? "text-[#f3ca35]" : "text-[#f7f8f6]"}`}><span className="truncate">{chat.title}</span></Link>
                <button type="button" data-chat-menu-trigger aria-controls={openMenu?.chatId === chat.id ? `chat-menu-${chat.id}` : undefined} onClick={(event) => toggleMenu(event, chat.id)} aria-label={`Actions for ${chat.title}`} aria-expanded={openMenu?.chatId === chat.id} className="grid h-10 w-9 shrink-0 place-items-center rounded-md aria-expanded:bg-white/15 text-[#a8b9d0] hover:bg-white/10 hover:text-white focus-visible:text-white"><Ellipsis size={18} /></button>
              </div>
              {openMenu?.chatId === chat.id && <div id={`chat-menu-${chat.id}`} data-chat-menu style={{ left: openMenu.left, top: openMenu.top, width: openMenu.width, transform: openMenu.opensUp ? "translateY(-100%)" : undefined }} className="fixed z-50 flex flex-col gap-1 rounded-lg bg-[#1c304b] p-1 shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
                <button type="button" onClick={() => { closeMenuAndRestoreFocus(); void togglePin(chat); }} disabled={actionChatId === chat.id} className="flex min-h-10 items-center gap-2 rounded-md px-3 text-left text-xs hover:bg-white/10 focus-visible:bg-white/10 disabled:opacity-50"><Pin size={14} />{chat.isPinned ? "Unpin conversation" : "Pin conversation"}</button>
                <button type="button" onClick={() => { closeMenuAndRestoreFocus(); void deleteChat(chat); }} disabled={actionChatId === chat.id} className="flex min-h-10 items-center gap-2 rounded-md px-3 text-left text-xs text-[#ffd5c5] hover:bg-white/10 focus-visible:bg-white/10 disabled:opacity-50"><Trash2 size={14} />Delete conversation</button>
              </div>}
            </div>
            </Fragment>
          )) : <p className="px-2 py-3 text-xs leading-5 text-[#c1ccdc]">Your saved conversations will appear here.</p>}
          {hasMore && !isLoading && !loadError && <p className="px-2 py-3 text-xs text-[#c1ccdc]">Scroll for older conversations</p>}
        </nav>
        <div className="flex justify-between border-t border-white/15! p-3">
          <Link href="/" className="flex min-h-11 items-center gap-3 px-3 text-sm text-[#c1ccdc] hover:bg-white/10 hover:text-white"><House size={17} /> Home</Link>
          <button type="button" onClick={() => void signOut()} className="flex min-h-11 items-center gap-3 px-3 text-left text-sm text-[#c1ccdc] hover:bg-white/10 hover:text-white"><LogOut size={17} /> Sign out</button>
        </div>
      </aside>
    </>
  );
}
