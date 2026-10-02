import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeft,
  Bell,
  Bookmark,
  Camera,
  Check,
  CheckCheck,
  ChevronLeft,
  CircleUserRound,
  Compass,
  Edit3,
  FlipHorizontal,
  Heart,
  House,
  Image as ImageIcon,
  MessageCircle,
  MessageSquare,
  Mic,
  MoreHorizontal,
  Paperclip,
  Phone,
  Plus,
  Radio,
  Search,
  Send,
  Settings,
  Share2,
  SmilePlus,
  Sparkles,
  Sticker,
  Telescope,
  Trash2,
  UserPlus,
  Users,
  Video,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import creatorImage from "@/assets/feed-creator.jpg";
import techImage from "@/assets/feed-tech.jpg";
import communityImage from "@/assets/feed-community.jpg";
import lagosImage from "@/assets/feed-lagos.jpg";
import appIcon from "@/assets/popesphere-icon.png";

type Tab = "home" | "explore" | "messages" | "profile";
type Story = { name: string; image: string; isMine?: boolean };
type Post = { id: number; author: string; handle: string; time: string; text: string; image?: string; likes: number; comments: number; tag: string; liked?: boolean; saved?: boolean };
type CommentItem = { id: number; name: string; image: string; text: string; time: string; liked?: boolean };
type ChatMessage = { id: number; from: "me" | "them"; text: string; time: string; sticker?: string };
type Conversation = { id: string; name: string; handle: string; image: string; online: boolean; unread: number; messages: ChatMessage[] };

const initialPosts: Post[] = [
  { id: 1, author: "Amara Okafor", handle: "amara.creates", time: "18m", text: "Soft launches, bold ideas. Building in public from Lagos and loving every minute of it. 🌺", image: creatorImage, likes: 1248, comments: 86, tag: "Creative" },
  { id: 2, author: "Joshua Adeyemi", handle: "compounddev", time: "1h", text: "The best products feel simple because somebody cared deeply about every tiny decision. Today’s workspace is locked in. ⚡", image: techImage, likes: 824, comments: 42, tag: "Pope Tech" },
  { id: 3, author: "Nana & Co.", handle: "nanacollective", time: "3h", text: "Good people, Lagos skies, and conversations that turn into new beginnings.", image: communityImage, likes: 2106, comments: 118, tag: "Lifestyle" },
  { id: 4, author: "Tomi Balogun", handle: "tomiaroundtown", time: "5h", text: "Lagos always has another story around the corner. Which part of the city feels most like home to you?", image: lagosImage, likes: 3641, comments: 203, tag: "Media" },
];

const initialStories: Story[] = [
  { name: "Your sphere", image: creatorImage, isMine: true },
  { name: "Maya", image: communityImage }, { name: "Jide", image: techImage },
  { name: "Tomi", image: lagosImage }, { name: "Nana", image: creatorImage }, { name: "Kelechi", image: communityImage },
];

const initialConversations: Conversation[] = [
  { id: "amara", name: "Amara Okafor", handle: "amara.creates", image: creatorImage, online: true, unread: 2, messages: [{ id: 1, from: "them", text: "That post is beautiful. Are you coming to the creator meetup?", time: "10:42" }, { id: 2, from: "me", text: "Wouldn’t miss it. I’ll bring the camera this time ✨", time: "10:45" }, { id: 3, from: "them", text: "Perfect. I saved you a spot by the window.", time: "10:46" }] },
  { id: "joshua", name: "Joshua Adeyemi", handle: "compounddev", image: techImage, online: true, unread: 1, messages: [{ id: 4, from: "them", text: "The new build is moving. Want to review it tonight?", time: "09:18" }] },
  { id: "maya", name: "Maya James", handle: "mayajames", image: communityImage, online: false, unread: 0, messages: [{ id: 5, from: "them", text: "Keep creating 🔥", time: "Yesterday" }] },
  { id: "tomi", name: "Tomi Balogun", handle: "tomiaroundtown", image: lagosImage, online: false, unread: 0, messages: [{ id: 6, from: "them", text: "You need to see this side of Lagos.", time: "Mon" }] },
];

const seedComments: Record<number, CommentItem[]> = {
  1: [{ id: 1, name: "Maya James", image: communityImage, text: "This energy is everything! Keep creating 🔥", time: "12m" }, { id: 2, name: "Joshua Adeyemi", image: techImage, text: "The details are so good.", time: "8m", liked: true }],
  2: [{ id: 3, name: "Amara Okafor", image: creatorImage, text: "Simple always wins when the thinking is deep.", time: "42m" }],
};

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "PopeSphere — Your people. Your pulse." },
    { name: "description", content: "Share ideas, culture, messages, and moments with Nigeria's vibrant creator community." },
    { property: "og:title", content: "PopeSphere — Your people. Your pulse." },
    { property: "og:description", content: "A vibrant social space for creators, culture, and community." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: PopeSphere,
});

function PopeSphere() {
  const [tab, setTab] = useState<Tab>("home");
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [stories, setStories] = useState<Story[]>(initialStories);
  const [conversations, setConversations] = useState<Conversation[]>(initialConversations);
  const [comments, setComments] = useState(seedComments);
  const [followed, setFollowed] = useState<string[]>(["amara.creates"]);
  const [category, setCategory] = useState("For You");
  const [story, setStory] = useState<Story | null>(null);
  const [composer, setComposer] = useState(false);
  const [storyComposer, setStoryComposer] = useState(false);
  const [draft, setDraft] = useState("");
  const [draftTag, setDraftTag] = useState("Creative");
  const [commentsFor, setCommentsFor] = useState<number | null>(null);
  const [shareFor, setShareFor] = useState<number | null>(null);
  const [postMenu, setPostMenu] = useState<number | null>(null);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [viewingProfile, setViewingProfile] = useState<ProfileData | null>(null);
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [activityOpen, setActivityOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileEdit, setProfileEdit] = useState(false);
  const [liveOpen, setLiveOpen] = useState(false);
  const [online, setOnline] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [toast, setToast] = useState("");
  const [installPrompt, setInstallPrompt] = useState<"ios" | "android" | null>(null);

  useEffect(() => {
    const load = <T,>(key: string, fallback: T) => {
      const value = window.localStorage.getItem(key);
      if (!value) return fallback;
      try { return JSON.parse(value) as T; } catch { return fallback; }
    };
    setPosts(load("popesphere-posts", initialPosts));
    setStories(load("popesphere-stories", initialStories));
    setConversations(load("popesphere-dms", initialConversations));
    setComments(load("popesphere-comments", seedComments));
    setFollowed(load("popesphere-followed", ["amara.creates"]));
    setDarkMode(window.localStorage.getItem("popesphere-dark") === "true");
    const update = () => setOnline(navigator.onLine);
    update(); window.addEventListener("online", update); window.addEventListener("offline", update);
    const dismissedAt = Number(window.localStorage.getItem("popesphere-install-dismissed") ?? 0);
    if (Date.now() - dismissedAt > 7 * 24 * 60 * 60 * 1000) {
      const ua = navigator.userAgent; const standalone = window.matchMedia("(display-mode: standalone)").matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
      if (!standalone && /iPad|iPhone|iPod/.test(ua)) setInstallPrompt("ios"); else if (!standalone && /Android/.test(ua)) setInstallPrompt("android");
    }
    setHydrated(true);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);

  useEffect(() => { if (!hydrated) return; window.localStorage.setItem("popesphere-posts", JSON.stringify(posts)); window.localStorage.setItem("popesphere-stories", JSON.stringify(stories)); window.localStorage.setItem("popesphere-dms", JSON.stringify(conversations)); window.localStorage.setItem("popesphere-comments", JSON.stringify(comments)); window.localStorage.setItem("popesphere-followed", JSON.stringify(followed)); window.localStorage.setItem("popesphere-dark", String(darkMode)); }, [comments, conversations, darkMode, followed, hydrated, posts, stories]);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(""), 2400); return () => window.clearTimeout(timer); }, [toast]);

  const visiblePosts = useMemo(() => category === "For You" ? posts : posts.filter((post) => category === "Trending" ? post.likes > 1000 : category === "Tech" ? post.tag === "Pope Tech" : Boolean(post.image)), [category, posts]);
  const showToast = (message: string) => setToast(message);
  const togglePost = (id: number, field: "liked" | "saved") => setPosts((items) => items.map((post) => post.id === id ? { ...post, [field]: !post[field], likes: field === "liked" ? post.likes + (post.liked ? -1 : 1) : post.likes } : post));
  const publish = (text: string, tag: string) => { if (!text.trim()) return; setPosts((items) => [{ id: Date.now(), author: "Jessica Nwosu", handle: "jessicanwosu", time: "now", text: text.trim(), likes: 0, comments: 0, tag }, ...items]); setDraft(""); setComposer(false); setTab("home"); showToast("Post published to your sphere"); };
  const saveEdit = (id: number, text: string, tag: string) => { setPosts((items) => items.map((post) => post.id === id ? { ...post, text, tag } : post)); setEditingPost(null); showToast("Post updated"); };
  const deletePost = (id: number) => { setPosts((items) => items.filter((post) => post.id !== id)); setPostMenu(null); showToast("Post removed"); };
  const addComment = (id: number, text: string) => { if (!text.trim()) return; setComments((items) => ({ ...items, [id]: [...(items[id] ?? []), { id: Date.now(), name: "Jessica Nwosu", image: creatorImage, text: text.trim(), time: "now" }] })); setPosts((items) => items.map((post) => post.id === id ? { ...post, comments: post.comments + 1 } : post)); showToast("Comment added"); };
  const sendMessage = (conversationId: string, text: string, sticker?: string) => {
    if (!text.trim() && !sticker) return;
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const message: ChatMessage = sticker ? { id: Date.now(), from: "me", text: text.trim(), sticker, time } : { id: Date.now(), from: "me", text: text.trim(), time };
    setConversations((items) => items.map((conversation) => conversation.id === conversationId ? { ...conversation, unread: 0, messages: [...conversation.messages, message] } : conversation));
    if (text.trim()) {
      window.setTimeout(() => setConversations((items) => items.map((conversation) => conversation.id === conversationId ? { ...conversation, messages: [...conversation.messages, { id: Date.now() + 1, from: "them", text: "I love that. Let’s make it happen 🙌", time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }] } : conversation)), 900);
    }
  };
  const dismissInstall = () => { window.localStorage.setItem("popesphere-install-dismissed", String(Date.now())); setInstallPrompt(null); };

  return <main className={`app-stage${darkMode ? " dark" : ""}`}>
    <section className="phone-shell">
      {!online && <div className="offline-strip"><Zap size={14} /> Offline mode — showing cached feed</div>}
      {tab === "home" && <HomeFeed posts={visiblePosts} category={category} setCategory={setCategory} stories={stories} setStory={setStory} onCreateStory={() => setStoryComposer(true)} togglePost={togglePost} setCommentsFor={setCommentsFor} setShareFor={setShareFor} setPostMenu={setPostMenu} openProfile={setViewingProfile} openMessages={() => setTab("messages")} openActivity={() => setActivityOpen(true)} />}
      {tab === "explore" && <ExploreScreen openProfile={setViewingProfile} openComposer={() => setComposer(true)} />}
      {tab === "messages" && <MessagesScreen conversations={conversations} activeChat={activeChat} setActiveChat={setActiveChat} sendMessage={sendMessage} />}
      {tab === "profile" && <ProfileScreen posts={posts} followed={followed} setFollowed={setFollowed} openSettings={() => setSettingsOpen(true)} openEdit={() => setProfileEdit(true)} />}
      <nav className="bottom-nav" aria-label="Main navigation">
        <NavItem label="Home" active={tab === "home"} onClick={() => setTab("home")} icon={<House />} />
        <NavItem label="Explore" active={tab === "explore"} onClick={() => setTab("explore")} icon={<Telescope />} />
        <Button variant="create" aria-label="Create post" onClick={() => setComposer(true)}><Plus size={24} /></Button>
        <NavItem label="Messages" active={tab === "messages"} onClick={() => setTab("messages")} icon={<Send />} badge />
        <NavItem label="Profile" active={tab === "profile"} onClick={() => setTab("profile")} icon={<CircleUserRound />} />
      </nav>
    </section>
    {story && <StoryModal story={story} onClose={() => setStory(null)} />}
    {storyComposer && <StoryComposer onClose={() => setStoryComposer(false)} onPublish={(name) => { setStories((items) => [{ name, image: creatorImage, isMine: true }, ...items.filter((item) => !item.isMine)]); setStoryComposer(false); showToast("Your story is live"); }} />}
    {composer && <Composer draft={draft} setDraft={setDraft} tag={draftTag} setTag={setDraftTag} publish={publish} onClose={() => setComposer(false)} onGoLive={() => { setComposer(false); setLiveOpen(true); }} />}
    {editingPost && <PostEditor post={editingPost} onClose={() => setEditingPost(null)} onSave={saveEdit} />}
    {commentsFor !== null && <CommentSheet comments={comments[commentsFor] ?? []} onClose={() => setCommentsFor(null)} onSend={(text) => addComment(commentsFor, text)} />}
    {shareFor !== null && <ShareSheet conversations={conversations} onClose={() => setShareFor(null)} onMessage={(id) => { setShareFor(null); setActiveChat(id); setTab("messages"); }} onToast={showToast} />}
    {postMenu !== null && <PostMenu onClose={() => setPostMenu(null)} onEdit={() => { const post = posts.find((item) => item.id === postMenu); if (post) setEditingPost(post); setPostMenu(null); }} onDelete={() => deletePost(postMenu)} onCopy={() => { void navigator.clipboard?.writeText(window.location.href); setPostMenu(null); showToast("Post link copied"); }} />}
    {viewingProfile && <UserProfileSheet profile={viewingProfile} following={followed.includes(viewingProfile.handle)} onClose={() => setViewingProfile(null)} onFollow={() => setFollowed((items) => items.includes(viewingProfile.handle) ? items.filter((item) => item !== viewingProfile.handle) : [...items, viewingProfile.handle])} onMessage={() => { const conversation = conversations.find((item) => item.handle === viewingProfile.handle); if (conversation) { setActiveChat(conversation.id); setTab("messages"); } setViewingProfile(null); }} />}
    {activityOpen && <ActivityCenter onClose={() => setActivityOpen(false)} />}
    {settingsOpen && <SettingsSheet darkMode={darkMode} setDarkMode={setDarkMode} onClose={() => setSettingsOpen(false)} onToast={showToast} />}
    {profileEdit && <ProfileEditor onClose={() => setProfileEdit(false)} onSave={() => { setProfileEdit(false); showToast("Profile saved"); }} />}
    {liveOpen && <LiveStudio onClose={() => setLiveOpen(false)} onToast={showToast} />}
    {installPrompt && <InstallPrompt platform={installPrompt} onClose={dismissInstall} />}
    {toast && <div className="toast" role="status"><Check size={15} />{toast}</div>}
  </main>;
}

function HomeFeed({ posts, category, setCategory, stories, setStory, onCreateStory, togglePost, setCommentsFor, setShareFor, setPostMenu, openProfile, openMessages, openActivity }: { posts: Post[]; category: string; setCategory: (value: string) => void; stories: Story[]; setStory: (story: Story) => void; onCreateStory: () => void; togglePost: (id: number, field: "liked" | "saved") => void; setCommentsFor: (id: number) => void; setShareFor: (id: number) => void; setPostMenu: (id: number) => void; openProfile: (profile: ProfileData) => void; openMessages: () => void; openActivity: () => void }) {
  return <div className="screen feed-screen"><header className="topbar"><div className="brand-lockup"><img src={appIcon} alt="" width={36} height={36} /><span>Pope<span>Sphere</span></span></div><div className="top-actions"><Button variant="icon" aria-label="Messages" onClick={openMessages}><Send size={20} /><i>3</i></Button><Button variant="icon" aria-label="Notifications" onClick={openActivity}><Bell size={21} /></Button></div></header>
    <section className="stories" aria-label="Spheres">{stories.map((item) => <Button variant="ghost" className="story" key={item.name} onClick={() => item.isMine ? onCreateStory() : setStory(item)}><span className="story-ring"><img src={item.image} alt="" /></span><small>{item.name}</small>{item.isMine && <b><Plus size={11} /></b>}</Button>)}</section>
    <div className="feed-tabs">{["For You", "Trending", "Tech", "Media"].map((item) => <Button key={item} variant="chip" data-active={category === item} onClick={() => setCategory(item)}>{item}</Button>)}</div>
    <div className="feed-list">{posts.map((post, index) => <div key={post.id}>{index === 2 && <DiscoveryCard openProfile={openProfile} />}{index > 0 && index % 5 === 0 && <SponsoredCard onToast={() => undefined} />}<PostCard post={post} togglePost={togglePost} setCommentsFor={setCommentsFor} setShareFor={setShareFor} setPostMenu={setPostMenu} openProfile={openProfile} /> </div>)}{posts.length === 0 && <div className="empty"><Sparkles /><h3>A fresh sphere</h3><p>Nothing here yet. Try another category.</p></div>}</div>
  </div>;
}

type ProfileData = { name: string; handle: string; image: string; cover: string; bio: string; followers: string; posts: number; verified?: boolean };
const profiles: Record<string, ProfileData> = {
  "amara.creates": { name: "Amara Okafor", handle: "amara.creates", image: creatorImage, cover: creatorImage, bio: "Visual storyteller building a softer, braver Lagos.", followers: "8.2K", posts: 48, verified: true },
  compounddev: { name: "Joshua Adeyemi", handle: "compounddev", image: techImage, cover: techImage, bio: "Products, systems, and the discipline to ship.", followers: "5.7K", posts: 31, verified: true },
  nanacollective: { name: "Nana & Co.", handle: "nanacollective", image: communityImage, cover: communityImage, bio: "People, places, and little moments worth keeping.", followers: "12.4K", posts: 76 },
  tomiaroundtown: { name: "Tomi Balogun", handle: "tomiaroundtown", image: lagosImage, cover: lagosImage, bio: "Finding the next story around every corner.", followers: "19K", posts: 104 },
};

function PostCard({ post, togglePost, setCommentsFor, setShareFor, setPostMenu, openProfile }: { post: Post; togglePost: (id: number, field: "liked" | "saved") => void; setCommentsFor: (id: number) => void; setShareFor: (id: number) => void; setPostMenu: (id: number) => void; openProfile: (profile: ProfileData) => void }) {
  const profile = profiles[post.handle] ?? { name: post.author, handle: post.handle, image: post.image ?? creatorImage, cover: post.image ?? creatorImage, bio: "A member of the PopeSphere community.", followers: "1.2K", posts: 12 };
  return <article className="post-card"><header className="post-head"><Button variant="ghost" className="avatar-button" onClick={() => openProfile(profile)}><Avatar image={post.image ?? creatorImage} /></Button><Button variant="ghost" className="post-person" onClick={() => openProfile(profile)}><strong>{post.author}{<Check size={12} />}</strong><span>@{post.handle} · {post.time}</span></Button><Button variant="icon" aria-label="Post options" onClick={() => setPostMenu(post.id)}><MoreHorizontal /></Button></header><p className="post-copy">{post.text}</p>{post.image && <div className="post-media"><img src={post.image} alt={`${post.author}'s post`} loading="lazy" width={1024} height={1280} /><span>{post.tag}</span></div>}<footer className="engagement"><Button variant="ghost" className={post.liked ? "is-liked" : ""} onClick={() => togglePost(post.id, "liked")}><Heart fill={post.liked ? "currentColor" : "none"} /> {compact(post.likes)}</Button><Button variant="ghost" onClick={() => setCommentsFor(post.id)}><MessageCircle /> {post.comments}</Button><Button variant="ghost" aria-label="Share" onClick={() => setShareFor(post.id)}><Share2 /></Button><Button variant="ghost" className="bookmark" aria-label="Save post" onClick={() => togglePost(post.id, "saved")}><Bookmark fill={post.saved ? "currentColor" : "none"} /></Button></footer></article>;
}

function DiscoveryCard({ openProfile }: { openProfile: (profile: ProfileData) => void }) { const people = [profiles["amara.creates"], profiles["compounddev"], profiles["nanacollective"], profiles["tomiaroundtown"]].filter((profile): profile is ProfileData => Boolean(profile)); return <section className="discovery-card"><div className="section-title"><div><span>People to know</span><h3>Expand your sphere</h3></div><Users /></div><div className="people-row">{people.map((profile) => <div className="person-card" key={profile.handle}><Button variant="ghost" className="person-avatar" onClick={() => openProfile(profile)}><img src={profile.image} alt="" /></Button><strong>{profile.name}</strong><small>Creator</small><Button variant="default" onClick={() => openProfile(profile)}>View</Button></div>)}</div></section>; }
function SponsoredCard({ onToast }: { onToast: () => void }) { return <article className="sponsored"><Button variant="icon" aria-label="Hide ad" onClick={onToast}><X size={15} /></Button><div className="sponsor-label">PROMOTED · POPE TECHNOLOGIES</div><div className="sponsor-art"><img src={appIcon} alt="Pope Technologies" width={100} height={100} /><div><h3>Ideas deserve momentum.</h3><p>Digital products crafted for ambitious African brands.</p></div></div><Button variant="outline" onClick={onToast}>Visit sponsor <ChevronLeft className="rotate-180" size={16} /></Button></article>; }

function ExploreScreen({ openProfile, openComposer }: { openProfile: (profile: ProfileData) => void; openComposer: () => void }) { const [search, setSearch] = useState(""); const trends: [string, string][] = [["#BuildInPublic", "12.8K posts"], ["#LagosCreatives", "8.4K posts"], ["#TechNigeria", "6.1K posts"], ["#SoftLife", "4.7K posts"]]; const results = Object.values(profiles).filter((profile) => `${profile.name} ${profile.handle}`.toLowerCase().includes(search.toLowerCase())); return <div className="screen inner-screen"><ScreenTitle title="Explore" action={<Button variant="icon" aria-label="Create a post" onClick={openComposer}><Plus size={20} /></Button>} /><label className="search-box"><Search /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search people, posts and tags" /></label>{search && <section className="search-results">{results.map((profile) => <Button variant="ghost" key={profile.handle} onClick={() => openProfile(profile)}><Avatar image={profile.image} /><span><strong>{profile.name}</strong><small>@{profile.handle}</small></span></Button>)}</section>}<div className="explore-feature"><img src={lagosImage} alt="Lagos creative culture" /><div><small>SPHERE OF THE DAY</small><h2>Lagos after light</h2><p>See the city through its creators.</p></div></div><section className="section-block"><div className="section-title"><h3>Trending now</h3><Zap /></div>{trends.map(([tag, count], i) => <Button variant="ghost" className="trend-row" key={tag} onClick={() => setSearch(tag)}><b>0{i + 1}</b><span><strong>{tag}</strong><small>{count}</small></span><ChevronLeft className="rotate-180" /></Button>)}</section></div>; }

function MessagesScreen({ conversations, activeChat, setActiveChat, sendMessage }: { conversations: Conversation[]; activeChat: string | null; setActiveChat: (id: string | null) => void; sendMessage: (id: string, text: string, sticker?: string) => void }) { const conversation = conversations.find((item) => item.id === activeChat); return <div className="screen messages-screen">{conversation ? <ChatView conversation={conversation} onBack={() => setActiveChat(null)} sendMessage={sendMessage} /> : <><ScreenTitle title="Messages" action={<Button variant="icon" aria-label="New message"><Edit3 size={19} /></Button>} /><label className="search-box"><Search /><input placeholder="Search conversations" /></label><div className="inbox-heading"><span>Inbox</span><small>{conversations.reduce((count, item) => count + item.unread, 0)} unread</small></div><div className="conversation-list">{conversations.map((item) => <Button variant="ghost" className="conversation-row" key={item.id} onClick={() => setActiveChat(item.id)}><span className="avatar-wrap"><Avatar image={item.image} />{item.online && <i />}</span><span className="conversation-copy"><strong>{item.name}</strong><small>{item.messages[item.messages.length - 1]?.text}</small></span><span className="conversation-meta"><small>{item.messages[item.messages.length - 1]?.time}</small>{item.unread > 0 && <b>{item.unread}</b>}</span></Button>)}</div><div className="message-empty"><MessageSquare /><strong>Your messages, your people.</strong><span>Start a conversation and keep the good ideas moving.</span></div></>}</div>; }

function ChatView({ conversation, onBack, sendMessage }: { conversation: Conversation; onBack: () => void; sendMessage: (id: string, text: string, sticker?: string) => void }) { const [text, setText] = useState(""); const [showStickers, setShowStickers] = useState(false); const stickers = ["🔥", "❤️", "⚡", "🙌", "🚀", "✨"]; const submit = (sticker?: string) => { sendMessage(conversation.id, text, sticker); setText(""); setShowStickers(false); }; return <div className="chat-view"><header className="chat-header"><Button variant="icon" aria-label="Back to messages" onClick={onBack}><ArrowLeft /></Button><Avatar image={conversation.image} /><div><strong>{conversation.name}</strong><small>{conversation.online ? "Active now" : `@${conversation.handle}`}</small></div><div className="chat-actions"><Button variant="icon" aria-label="Start audio call" onClick={() => undefined}><Phone size={18} /></Button><Button variant="icon" aria-label="Start video call" onClick={() => undefined}><Video size={19} /></Button></div></header><div className="chat-messages"><div className="chat-intro"><Avatar image={conversation.image} /><strong>{conversation.name}</strong><small>@{conversation.handle} · {conversation.online ? "online now" : "PopeSphere creator"}</small></div>{conversation.messages.map((message) => <div className={`bubble-row ${message.from === "me" ? "mine" : ""}`} key={message.id}><div className="message-bubble">{message.sticker && <strong className="sticker-message">{message.sticker}</strong>}{message.text && <span>{message.text}</span>}<small>{message.time}{message.from === "me" && <CheckCheck size={12} />}</small></div></div>)}</div>{showStickers && <div className="sticker-picker">{stickers.map((sticker) => <Button variant="ghost" key={sticker} onClick={() => submit(sticker)}>{sticker}</Button>)}</div>}<div className="chat-composer"><Button variant="icon" aria-label="Attach file" onClick={() => undefined}><Paperclip size={19} /></Button><input value={text} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") submit(); }} placeholder="Write a message…" /><Button variant="icon" aria-label="Choose sticker" onClick={() => setShowStickers((value) => !value)}><Sticker size={19} /></Button>{text.trim() ? <Button variant="icon" aria-label="Send message" onClick={() => submit()}><Send size={19} /></Button> : <Button variant="icon" aria-label="Record voice message" onClick={() => undefined}><Mic size={19} /></Button>}</div></div>; }

function ActivityCenter({ onClose }: { onClose: () => void }) { const [filter, setFilter] = useState("All"); const events: [string, string, string, string, string][] = [["Amara Okafor", "liked your post", creatorImage, "2m", "All"], ["Maya James", "started following you", communityImage, "18m", "Follows"], ["Joshua Adeyemi", "mentioned you in a comment", techImage, "1h", "Mentions"], ["Tomi Balogun", "saved your post", lagosImage, "3h", "All"]]; return <div className="modal-layer sheet-layer"><section className="sheet activity-sheet"><div className="sheet-handle" /><header><h2>Activity</h2><Button variant="icon" aria-label="Close activity" onClick={onClose}><X /></Button></header><div className="activity-tabs">{["All", "Mentions", "Follows"].map((item) => <Button variant="chip" data-active={filter === item} key={item} onClick={() => setFilter(item)}>{item}</Button>)}</div><section className="section-block"><h3>Today</h3>{events.filter((event) => filter === "All" || event[4] === filter).map(([name, action, image, time]) => <div className="activity-row" key={name}><Avatar image={image} /><p><strong>{name}</strong>{action}<small>{time}</small></p><img src={image} alt="" /></div>)}</section></section></div>; }

function ProfileScreen({ posts, followed, setFollowed, openSettings, openEdit }: { posts: Post[]; followed: string[]; setFollowed: (items: string[]) => void; openSettings: () => void; openEdit: () => void }) { const [view, setView] = useState("Media"); return <div className="screen profile-screen"><header className="profile-cover"><img src={lagosImage} alt="Lagos skyline" /><Button variant="icon" aria-label="Settings" onClick={openSettings}><Settings /></Button></header><div className="profile-main"><img className="profile-avatar" src={creatorImage} alt="Jessica Nwosu" /><Button variant="outline" onClick={openEdit}>Edit profile</Button><div className="profile-identity"><h1>Jessica Nwosu <Check /></h1><span>@jessicanwosu</span><p>Designing warm, useful things. Lagos creative, culture lover & perpetual optimist. ✨</p></div><div className="stats"><div><strong>{posts.length + 12}</strong><span>Posts</span></div><div><strong>12.4K</strong><span>Followers</span></div><div><strong>{384 + followed.length}</strong><span>Following</span></div><div className="score"><strong>92</strong><span>Sphere Score</span></div></div><div className="profile-tabs">{["Posts", "Media", "Saved"].map((item) => <Button key={item} variant="ghost" data-active={view === item} onClick={() => setView(item)}>{item}</Button>)}</div>{view === "Media" ? <div className="media-grid">{[creatorImage, techImage, communityImage, lagosImage, communityImage, creatorImage].map((image, i) => <img src={image} alt="" key={i} />)}</div> : <div className="profile-list">{posts.filter((post) => view === "Posts" || post.saved).slice(0, 6).map((post) => <div key={post.id}><strong>{post.text}</strong><small>{compact(post.likes)} appreciations</small></div>)}</div>}<footer className="crafted"><img src={appIcon} alt="" /><span>Crafted with precision by<br /><strong>Pope Technologies</strong></span></footer></div></div>; }

function ScreenTitle({ title, action }: { title: string; action: ReactNode }) { return <header className="screen-title"><h1>{title}</h1>{action}</header>; }
function Avatar({ image }: { image: string }) { return <span className="avatar"><img src={image} alt="" /></span>; }
function NavItem({ label, icon, active, onClick, badge }: { label: string; icon: ReactNode; active: boolean; onClick: () => void; badge?: boolean }) { return <Button variant="ghost" className="nav-item" data-active={active} onClick={onClick}>{icon}{badge && <i /> }<span>{label}</span></Button>; }
function compact(value: number) { return value >= 1000 ? `${(value / 1000).toFixed(1)}K` : value; }

function StoryModal({ story, onClose }: { story: Story; onClose: () => void }) { const [reply, setReply] = useState(""); return <div className="modal-layer story-modal"><div className="story-view"><img src={story.image} alt={`${story.name}'s story`} /><div className="story-progress"><i /></div><header><Avatar image={story.image} /><strong>{story.name}</strong><span>12m</span><Button variant="icon" aria-label="Close story" onClick={onClose}><X /></Button></header><footer><input value={reply} onChange={(event) => setReply(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { setReply(""); onClose(); } }} placeholder="Send a message…" /><Button variant="icon" aria-label="React to story" onClick={onClose}><Heart /></Button></footer></div></div>; }
function StoryComposer({ onClose, onPublish }: { onClose: () => void; onPublish: (name: string) => void }) { const [text, setText] = useState(""); return <div className="modal-layer sheet-layer"><section className="sheet story-composer"><div className="sheet-handle" /><header><Button variant="icon" aria-label="Close story composer" onClick={onClose}><X /></Button><h2>New story</h2><Button variant="default" disabled={!text.trim()} onClick={() => onPublish(text.trim())}>Share</Button></header><div className="story-draft"><Sparkles /><textarea autoFocus maxLength={90} value={text} onChange={(event) => setText(event.target.value)} placeholder="What’s happening in your sphere?" /></div><div className="story-backgrounds"><span>Choose a mood</span>{["Warm", "Electric", "Fresh"].map((item) => <Button variant="chip" key={item}>{item}</Button>)}</div></section></div>; }
function Composer({ draft, setDraft, tag, setTag, publish, onClose, onGoLive }: { draft: string; setDraft: (value: string) => void; tag: string; setTag: (value: string) => void; publish: (text: string, tag: string) => void; onClose: () => void; onGoLive: () => void }) { const tags: [string, string][] = [["Pope Tech", "#Tech"], ["Lifestyle", "#Lifestyle"], ["Campus", "#Campus"], ["Creative", "#Creative"]]; return <div className="modal-layer sheet-layer" onMouseDown={(event) => event.currentTarget === event.target && onClose()}><section className="sheet composer"><div className="sheet-handle" /><header><Button variant="icon" aria-label="Close composer" onClick={onClose}><X /></Button><h2>Create post</h2><Button variant="default" onClick={() => publish(draft, tag)} disabled={!draft.trim()}>Post</Button></header><div className="compose-body"><Avatar image={creatorImage} /><textarea autoFocus maxLength={280} placeholder="What’s alive in your sphere?" value={draft} onChange={(event) => setDraft(event.target.value)} /></div><div className="compose-tags">{tags.map(([value, label]) => <Button variant="chip" data-active={tag === value} key={value} onClick={() => setTag(value)}>{label}</Button>)}</div><footer><div className="compose-tools"><Button variant="icon" aria-label="Add photo"><ImageIcon /></Button><Button variant="icon" aria-label="Add sticker"><SmilePlus /></Button><Button variant="icon" aria-label="Go live" onClick={onGoLive}><Radio /></Button></div><span>{draft.length}/280</span></footer></section></div>; }
function PostEditor({ post, onClose, onSave }: { post: Post; onClose: () => void; onSave: (id: number, text: string, tag: string) => void }) { const [text, setText] = useState(post.text); const [tag, setTag] = useState(post.tag); return <div className="modal-layer sheet-layer"><section className="sheet composer"><div className="sheet-handle" /><header><Button variant="icon" aria-label="Close editor" onClick={onClose}><X /></Button><h2>Edit post</h2><Button variant="default" disabled={!text.trim()} onClick={() => onSave(post.id, text.trim(), tag)}>Save</Button></header><div className="compose-body"><Avatar image={post.image ?? creatorImage} /><textarea autoFocus maxLength={280} value={text} onChange={(event) => setText(event.target.value)} /></div><div className="compose-tags">{["Pope Tech", "Lifestyle", "Campus", "Creative"].map((value) => <Button variant="chip" data-active={tag === value} key={value} onClick={() => setTag(value)}>{value}</Button>)}</div></section></div>; }
function CommentSheet({ comments, onClose, onSend }: { comments: CommentItem[]; onClose: () => void; onSend: (text: string) => void }) { const [text, setText] = useState(""); return <div className="modal-layer sheet-layer"><section className="sheet comments-sheet"><div className="sheet-handle" /><header><h2>Conversation</h2><Button variant="icon" aria-label="Close comments" onClick={onClose}><X /></Button></header><div className="comment-list">{comments.map((comment) => <div className="sample-comment" key={comment.id}><Avatar image={comment.image} /><p><strong>{comment.name}</strong>{comment.text}<small>{comment.time} · Reply {comment.liked && <Heart size={11} fill="currentColor" />}</small></p></div>)}{comments.length === 0 && <p className="muted-copy">Be the first to say something thoughtful.</p>}</div><footer><Avatar image={creatorImage} /><input value={text} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { onSend(text); setText(""); } }} placeholder="Join the conversation…" /><Button variant="icon" aria-label="Send comment" onClick={() => { onSend(text); setText(""); }}><Send /></Button></footer></section></div>; }
function ShareSheet({ conversations, onClose, onMessage, onToast }: { conversations: Conversation[]; onClose: () => void; onMessage: (id: string) => void; onToast: (message: string) => void }) { return <div className="modal-layer sheet-layer"><section className="sheet share-sheet"><div className="sheet-handle" /><header><h2>Share this post</h2><Button variant="icon" aria-label="Close share sheet" onClick={onClose}><X /></Button></header><div>{conversations.slice(0, 4).map((conversation) => <Button variant="ghost" key={conversation.id} onClick={() => onMessage(conversation.id)}><Avatar image={conversation.image} /><span>{conversation.name.split(" ")[0]}</span></Button>)}</div><Button variant="outline" onClick={() => { void navigator.clipboard?.writeText(window.location.href); onToast("Post link copied"); onClose(); }}><Share2 /> Copy link</Button></section></div>; }
function PostMenu({ onClose, onEdit, onDelete, onCopy }: { onClose: () => void; onEdit: () => void; onDelete: () => void; onCopy: () => void }) { return <div className="modal-layer sheet-layer" onMouseDown={(event) => event.currentTarget === event.target && onClose()}><section className="sheet action-sheet"><div className="sheet-handle" /><header><h2>Post options</h2><Button variant="icon" aria-label="Close post options" onClick={onClose}><X /></Button></header><Button variant="ghost" onClick={onEdit}><Edit3 /> Edit post</Button><Button variant="ghost" onClick={onCopy}><Share2 /> Copy link</Button><Button variant="ghost" className="danger-action" onClick={onDelete}><Trash2 /> Delete post</Button></section></div>; }
function UserProfileSheet({ profile, following, onClose, onFollow, onMessage }: { profile: ProfileData; following: boolean; onClose: () => void; onFollow: () => void; onMessage: () => void }) { return <div className="modal-layer sheet-layer"><section className="sheet user-profile-sheet"><div className="sheet-handle" /><Button variant="icon" className="sheet-close" aria-label="Close profile" onClick={onClose}><X /></Button><img className="user-cover" src={profile.cover} alt="" /><div className="user-profile-content"><Avatar image={profile.image} /><h2>{profile.name} {profile.verified && <Check />}</h2><span>@{profile.handle}</span><p>{profile.bio}</p><div className="user-stats"><strong>{profile.posts}<small>Posts</small></strong><strong>{profile.followers}<small>Followers</small></strong><strong>386<small>Following</small></strong></div><div className="profile-actions"><Button variant={following ? "outline" : "default"} onClick={onFollow}>{following ? "Following" : "Follow"}</Button><Button variant="outline" onClick={onMessage}><MessageCircle /> Message</Button></div></div></section></div>; }
function SettingsSheet({ darkMode, setDarkMode, onClose, onToast }: { darkMode: boolean; setDarkMode: (value: boolean) => void; onClose: () => void; onToast: (message: string) => void }) { return <div className="modal-layer sheet-layer"><section className="sheet settings-sheet"><div className="sheet-handle" /><header><h2>Settings</h2><Button variant="icon" aria-label="Close settings" onClick={onClose}><X /></Button></header><div className="settings-group"><span>Preferences</span><Button variant="ghost" onClick={() => setDarkMode(!darkMode)}><span className="setting-icon">{darkMode ? <VolumeX /> : <Volume2 />}</span><span><strong>Dark appearance</strong><small>{darkMode ? "On" : "Off"}</small></span><i className={`toggle ${darkMode ? "on" : ""}`} /></Button><Button variant="ghost" onClick={() => onToast("Notifications are on")}><span className="setting-icon"><Bell /></span><span><strong>Notifications</strong><small>Mentions, messages, and follows</small></span><i className="toggle on" /></Button></div><div className="settings-group"><span>About</span><Button variant="ghost" onClick={() => onToast("PopeSphere is ready for your sphere") }><span className="setting-icon"><Sparkles /></span><span><strong>About PopeSphere</strong><small>Built by Pope Technologies</small></span></Button><Button variant="ghost" onClick={() => onToast("Your local data is safe on this device") }><span className="setting-icon"><Settings /></span><span><strong>Storage & privacy</strong><small>Local-first and offline ready</small></span></Button></div><Button variant="outline" className="settings-close" onClick={onClose}>Done</Button></section></div>; }
function ProfileEditor({ onClose, onSave }: { onClose: () => void; onSave: () => void }) { return <div className="modal-layer sheet-layer"><section className="sheet profile-editor"><div className="sheet-handle" /><header><Button variant="icon" aria-label="Close profile editor" onClick={onClose}><X /></Button><h2>Edit profile</h2><Button variant="default" onClick={onSave}>Save</Button></header><div className="edit-avatar"><img src={creatorImage} alt="Jessica Nwosu" /><Button variant="icon" aria-label="Change profile photo"><Camera size={17} /></Button></div><label>Display name<input defaultValue="Jessica Nwosu" /></label><label>Username<input defaultValue="jessicanwosu" /></label><label>Bio<textarea defaultValue="Designing warm, useful things. Lagos creative, culture lover & perpetual optimist. ✨" /></label></section></div>; }
function LiveStudio({ onClose, onToast }: { onClose: () => void; onToast: (message: string) => void }) { const [micOn, setMicOn] = useState(true); const [camera, setCamera] = useState(true); const [viewers, setViewers] = useState(28); const [ended, setEnded] = useState(false); useEffect(() => { const timer = window.setInterval(() => setViewers((value) => value + 1), 3500); return () => window.clearInterval(timer); }, []); if (ended) return <div className="modal-layer"><section className="live-summary"><Radio /><h2>Your live is over</h2><p>{viewers} people stopped by your sphere.</p><Button variant="default" onClick={onClose}>Done</Button></section></div>; return <div className="modal-layer live-layer"><section className="live-studio"><div className="live-camera">{camera ? <img src={creatorImage} alt="Your live camera" /> : <div className="camera-off"><Camera /><span>Camera off</span></div>}<div className="live-top"><Button variant="ghost" onClick={() => setEnded(true)}><X /> End</Button><span><i /> LIVE · {viewers}</span></div><div className="live-comments"><p><strong>Maya James</strong> joined your live</p><p><strong>Joshua Adeyemi</strong> This is the energy 🔥</p><p><strong>Amara Okafor</strong> Love this!</p></div><div className="live-controls"><Button variant="icon" aria-label="Flip camera" onClick={() => setCamera((value) => !value)}><FlipHorizontal /></Button><Button variant="icon" aria-label="Toggle microphone" onClick={() => setMicOn((value) => !value)}>{micOn ? <Mic /> : <VolumeX />}</Button><Button variant="create" aria-label="Send reaction" onClick={() => onToast("Reaction sent 🔥")}><Heart fill="currentColor" /></Button><Button variant="icon" aria-label="Toggle camera" onClick={() => setCamera((value) => !value)}>{camera ? <Video /> : <Camera />}</Button></div></div></section></div>; }
function InstallPrompt({ platform, onClose }: { platform: "ios" | "android"; onClose: () => void }) { return <aside className="install-prompt"><img src={appIcon} alt="PopeSphere" /><div><strong>Take PopeSphere with you</strong><p>{platform === "ios" ? "Tap Share, then ‘Add to Home Screen’ for the full app experience." : "Get the Android app for a faster, full-screen experience."}</p><div>{platform === "android" && <a href="https://github.com/Pope-Technologies/PopeSphere/releases/latest" target="_blank" rel="noreferrer">Download APK</a>}<Button variant="ghost" onClick={onClose}>Maybe later</Button></div></div><Button variant="icon" aria-label="Dismiss install prompt" onClick={onClose}><X /></Button></aside>; }
