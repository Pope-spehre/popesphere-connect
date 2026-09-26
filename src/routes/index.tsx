import { createFileRoute } from "@tanstack/react-router";
import {
  Bell,
  Bookmark,
  Check,
  ChevronLeft,
  Compass,
  Heart,
  Home,
  Image as ImageIcon,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  Settings,
  Share2,
  Sparkles,
  UserRound,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import creatorImage from "@/assets/feed-creator.jpg";
import techImage from "@/assets/feed-tech.jpg";
import communityImage from "@/assets/feed-community.jpg";
import lagosImage from "@/assets/feed-lagos.jpg";
import appIcon from "@/assets/popesphere-icon.png";

type Tab = "home" | "explore" | "activity" | "profile";
type Post = {
  id: number;
  author: string;
  handle: string;
  time: string;
  text: string;
  image?: string;
  likes: number;
  comments: number;
  tag: string;
  liked?: boolean;
  saved?: boolean;
};

const initialPosts: Post[] = [
  { id: 1, author: "Amara Okafor", handle: "amara.creates", time: "18m", text: "Soft launches, bold ideas. Building in public from Lagos and loving every minute of it. 🌺", image: creatorImage, likes: 1248, comments: 86, tag: "Creative" },
  { id: 2, author: "Joshua Adeyemi", handle: "compounddev", time: "1h", text: "The best products feel simple because somebody cared deeply about every tiny decision. Today’s workspace is locked in. ⚡", image: techImage, likes: 824, comments: 42, tag: "Pope Tech" },
  { id: 3, author: "Nana & Co.", handle: "nanacollective", time: "3h", text: "Good people, Lagos skies, and conversations that turn into new beginnings.", image: communityImage, likes: 2106, comments: 118, tag: "Lifestyle" },
  { id: 4, author: "Tomi Balogun", handle: "tomiaroundtown", time: "5h", text: "Lagos always has another story around the corner. Which part of the city feels most like home to you?", image: lagosImage, likes: 3641, comments: 203, tag: "Media" },
];

const stories = [
  ["Your sphere", creatorImage], ["Maya", communityImage], ["Jide", techImage], ["Tomi", lagosImage], ["Nana", creatorImage], ["Kelechi", communityImage],
] as const;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PopeSphere — Your people. Your pulse." },
      { name: "description", content: "Share ideas, culture, and moments with Nigeria's vibrant creator community." },
      { property: "og:title", content: "PopeSphere — Your people. Your pulse." },
      { property: "og:description", content: "A vibrant social space for creators, culture, and community." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PopeSphere,
});

function PopeSphere() {
  const [tab, setTab] = useState<Tab>("home");
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [category, setCategory] = useState("For You");
  const [story, setStory] = useState<(typeof stories)[number] | null>(null);
  const [composer, setComposer] = useState(false);
  const [draft, setDraft] = useState("");
  const [commentsFor, setCommentsFor] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [shareFor, setShareFor] = useState<number | null>(null);
  const [online, setOnline] = useState(true);
  const [installPrompt, setInstallPrompt] = useState<"ios" | "android" | null>(null);

  useEffect(() => {
    const cached = window.localStorage.getItem("popesphere-posts");
    if (cached) {
      try { setPosts(JSON.parse(cached) as Post[]); } catch { /* keep seed data */ }
    }
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    const dismissedAt = Number(window.localStorage.getItem("popesphere-install-dismissed") ?? 0);
    if (Date.now() - dismissedAt > 7 * 24 * 60 * 60 * 1000) {
      const ua = navigator.userAgent;
      const standalone = window.matchMedia("(display-mode: standalone)").matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
      if (!standalone && /iPad|iPhone|iPod/.test(ua)) setInstallPrompt("ios");
      else if (!standalone && /Android/.test(ua)) setInstallPrompt("android");
    }
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);

  useEffect(() => { window.localStorage.setItem("popesphere-posts", JSON.stringify(posts)); }, [posts]);

  const visiblePosts = useMemo(() => category === "For You" ? posts : posts.filter((post) => category === "Trending" ? post.likes > 1000 : category === "Tech" ? post.tag === "Pope Tech" : Boolean(post.image)), [category, posts]);

  const togglePost = (id: number, field: "liked" | "saved") => setPosts((items) => items.map((post) => post.id === id ? { ...post, [field]: !post[field], likes: field === "liked" ? post.likes + (post.liked ? -1 : 1) : post.likes } : post));
  const publish = () => {
    if (!draft.trim()) return;
    setPosts((items) => [{ id: Date.now(), author: "Jessica Nwosu", handle: "jessicanwosu", time: "now", text: draft.trim(), likes: 0, comments: 0, tag: "Creative" }, ...items]);
    setDraft(""); setComposer(false); setTab("home");
  };
  const dismissInstall = () => { window.localStorage.setItem("popesphere-install-dismissed", String(Date.now())); setInstallPrompt(null); };

  return (
    <main className="app-stage">
      <section className="phone-shell">
        {!online && <div className="offline-strip"><Zap size={14} /> Offline mode — showing cached feed</div>}
        {tab === "home" && <HomeFeed posts={visiblePosts} category={category} setCategory={setCategory} setStory={setStory} togglePost={togglePost} setCommentsFor={setCommentsFor} setShareFor={setShareFor} />}
        {tab === "explore" && <ExploreScreen />}
        {tab === "activity" && <ActivityScreen />}
        {tab === "profile" && <ProfileScreen posts={posts} />}
        <nav className="bottom-nav" aria-label="Main navigation">
          <NavItem label="Home" active={tab === "home"} onClick={() => setTab("home")} icon={<Home />} />
          <NavItem label="Explore" active={tab === "explore"} onClick={() => setTab("explore")} icon={<Compass />} />
          <Button variant="create" aria-label="Create post" onClick={() => setComposer(true)}><Plus size={27} /></Button>
          <NavItem label="Activity" active={tab === "activity"} onClick={() => setTab("activity")} icon={<Heart />} badge />
          <NavItem label="Profile" active={tab === "profile"} onClick={() => setTab("profile")} icon={<UserRound />} />
        </nav>
      </section>

      {story && <StoryModal story={story} onClose={() => setStory(null)} />}
      {composer && <Composer draft={draft} setDraft={setDraft} publish={publish} onClose={() => setComposer(false)} />}
      {commentsFor !== null && <CommentSheet comment={comment} setComment={setComment} onClose={() => setCommentsFor(null)} onSend={() => { if (comment.trim()) { setPosts((items) => items.map((p) => p.id === commentsFor ? { ...p, comments: p.comments + 1 } : p)); setComment(""); } }} />}
      {shareFor !== null && <ShareSheet onClose={() => setShareFor(null)} />}
      {installPrompt && <InstallPrompt platform={installPrompt} onClose={dismissInstall} />}
    </main>
  );
}

function HomeFeed({ posts, category, setCategory, setStory, togglePost, setCommentsFor, setShareFor }: { posts: Post[]; category: string; setCategory: (value: string) => void; setStory: (story: (typeof stories)[number]) => void; togglePost: (id: number, field: "liked" | "saved") => void; setCommentsFor: (id: number) => void; setShareFor: (id: number) => void }) {
  return <div className="screen feed-screen">
    <header className="topbar">
      <div className="brand-lockup"><img src={appIcon} alt="" width={36} height={36} /><span>Pope<span>Sphere</span></span></div>
      <div className="top-actions"><Button variant="icon" aria-label="Messages"><Send size={20} /><i>3</i></Button><Button variant="icon" aria-label="Notifications"><Bell size={21} /></Button></div>
    </header>
    <section className="stories" aria-label="Spheres">
      {stories.map((item, index) => <button className="story" key={item[0]} onClick={() => setStory(item)}><span className="story-ring"><img src={item[1]} alt="" /></span><small>{item[0]}</small>{index === 0 && <b><Plus size={11} /></b>}</button>)}
    </section>
    <div className="feed-tabs">{["For You", "Trending", "Tech", "Media"].map((item) => <Button key={item} variant="chip" data-active={category === item} onClick={() => setCategory(item)}>{item}</Button>)}</div>
    <div className="feed-list">
      {posts.map((post, index) => <div key={post.id}>{index === 2 && <DiscoveryCard />}<PostCard post={post} togglePost={togglePost} setCommentsFor={setCommentsFor} setShareFor={setShareFor} />{index === 3 && <SponsoredCard />}</div>)}
      {posts.length === 0 && <div className="empty"><Sparkles /><h3>A fresh sphere</h3><p>Nothing here yet. Try another category.</p></div>}
    </div>
  </div>;
}

function PostCard({ post, togglePost, setCommentsFor, setShareFor }: { post: Post; togglePost: (id: number, field: "liked" | "saved") => void; setCommentsFor: (id: number) => void; setShareFor: (id: number) => void }) {
  return <article className="post-card">
    <header className="post-head"><Avatar image={post.image ?? creatorImage} /><div className="post-person"><strong>{post.author}<Check size={12} /></strong><span>@{post.handle} · {post.time}</span></div><Button variant="icon" aria-label="More options"><MoreHorizontal /></Button></header>
    <p className="post-copy">{post.text}</p>
    {post.image && <div className="post-media"><img src={post.image} alt={`${post.author}'s post`} loading="lazy" width={1024} height={1280}/><span>{post.tag}</span></div>}
    <footer className="engagement">
      <Button variant="ghost" className={post.liked ? "is-liked" : ""} onClick={() => togglePost(post.id, "liked")}><Heart fill={post.liked ? "currentColor" : "none"} /> {compact(post.likes)}</Button>
      <Button variant="ghost" onClick={() => setCommentsFor(post.id)}><MessageCircle /> {post.comments}</Button>
      <Button variant="ghost" aria-label="Share" onClick={() => setShareFor(post.id)}><Share2 /></Button>
      <Button variant="ghost" className="bookmark" aria-label="Save post" onClick={() => togglePost(post.id, "saved")}><Bookmark fill={post.saved ? "currentColor" : "none"} /></Button>
    </footer>
  </article>;
}

function DiscoveryCard() {
  return <section className="discovery-card"><div className="section-title"><div><span>People to know</span><h3>Expand your sphere</h3></div><Users /></div><div className="people-row">{stories.slice(1, 5).map(([name, image]) => <div className="person-card" key={name}><img src={image} alt=""/><strong>{name}</strong><small>Creator</small><Button variant="default">Follow</Button></div>)}</div></section>;
}

function SponsoredCard() {
  return <article className="sponsored"><button aria-label="Hide ad"><X size={15}/></button><div className="sponsor-label">PROMOTED · POPE TECHNOLOGIES</div><div className="sponsor-art"><img src={appIcon} alt="Pope Technologies" width={100} height={100}/><div><h3>Ideas deserve momentum.</h3><p>Digital products crafted for ambitious African brands.</p></div></div><Button variant="outline">Visit sponsor <ChevronLeft className="rotate-180" size={16}/></Button></article>;
}

function ExploreScreen() {
  const trends = [["#BuildInPublic", "12.8K posts"], ["#LagosCreatives", "8.4K posts"], ["#TechNigeria", "6.1K posts"], ["#SoftLife", "4.7K posts"]];
  return <div className="screen inner-screen"><ScreenTitle title="Explore" action={<Settings size={20}/>} /><label className="search-box"><Search/><input placeholder="Search people, posts and tags" /></label><div className="explore-feature"><img src={lagosImage} alt="Lagos creative culture"/><div><small>SPHERE OF THE DAY</small><h2>Lagos after light</h2><p>See the city through its creators.</p></div></div><section className="section-block"><div className="section-title"><h3>Trending now</h3><Zap/></div>{trends.map(([tag, count], i) => <button className="trend-row" key={tag}><b>0{i + 1}</b><span><strong>{tag}</strong><small>{count}</small></span><ChevronLeft className="rotate-180"/></button>)}</section></div>;
}

function ActivityScreen() {
  const events = [["Amara Okafor", "liked your post", creatorImage, "2m"], ["Maya James", "started following you", communityImage, "18m"], ["Joshua Adeyemi", "mentioned you in a comment", techImage, "1h"], ["Tomi Balogun", "saved your post", lagosImage, "3h"]];
  return <div className="screen inner-screen"><ScreenTitle title="Activity" action={<Settings size={20}/>} /><div className="activity-tabs"><Button variant="chip" data-active="true">All</Button><Button variant="chip">Mentions</Button><Button variant="chip">Follows</Button></div><section className="section-block"><h3>Today</h3>{events.map(([name, action, image, time]) => <div className="activity-row" key={name}><Avatar image={image}/><p><strong>{name}</strong> {action}<small>{time}</small></p><img src={image} alt=""/></div>)}</section></div>;
}

function ProfileScreen({ posts }: { posts: Post[] }) {
  const [view, setView] = useState("Media");
  return <div className="screen profile-screen"><header className="profile-cover"><img src={lagosImage} alt="Lagos skyline"/><Button variant="icon" aria-label="Settings"><Settings/></Button></header><div className="profile-main"><img className="profile-avatar" src={creatorImage} alt="Jessica Nwosu"/><Button variant="outline">Edit profile</Button><div className="profile-identity"><h1>Jessica Nwosu <Check/></h1><span>@jessicanwosu</span><p>Designing warm, useful things. Lagos creative, culture lover & perpetual optimist. ✨</p></div><div className="stats"><div><strong>{posts.length + 12}</strong><span>Posts</span></div><div><strong>12.4K</strong><span>Followers</span></div><div><strong>384</strong><span>Following</span></div><div className="score"><strong>92</strong><span>Sphere Score</span></div></div><div className="profile-tabs">{["Posts", "Media", "Saved"].map((item) => <Button key={item} variant="ghost" data-active={view === item} onClick={() => setView(item)}>{item}</Button>)}</div>{view === "Media" ? <div className="media-grid">{[creatorImage, techImage, communityImage, lagosImage, communityImage, creatorImage].map((image, i) => <img src={image} alt="" key={i}/>)}</div> : <div className="profile-list">{posts.slice(0, 3).map((post) => <div key={post.id}><strong>{post.text}</strong><small>{compact(post.likes)} appreciations</small></div>)}</div>}<footer className="crafted"><img src={appIcon} alt=""/><span>Crafted with precision by<br/><strong>Pope Technologies</strong></span></footer></div></div>;
}

function ScreenTitle({ title, action }: { title: string; action: React.ReactNode }) { return <header className="screen-title"><h1>{title}</h1><Button variant="icon" aria-label="Settings">{action}</Button></header>; }
function Avatar({ image }: { image: string }) { return <span className="avatar"><img src={image} alt=""/></span>; }
function NavItem({ label, icon, active, onClick, badge }: { label: string; icon: React.ReactNode; active: boolean; onClick: () => void; badge?: boolean }) { return <button className="nav-item" data-active={active} onClick={onClick}>{icon}{badge && <i/>}<span>{label}</span></button>; }
function compact(value: number) { return value >= 1000 ? `${(value / 1000).toFixed(1)}K` : value; }

function StoryModal({ story, onClose }: { story: (typeof stories)[number]; onClose: () => void }) { return <div className="modal-layer story-modal"><div className="story-view"><img src={story[1]} alt={`${story[0]}'s story`}/><div className="story-progress"><i/></div><header><Avatar image={story[1]}/><strong>{story[0]}</strong><span>12m</span><Button variant="icon" aria-label="Close story" onClick={onClose}><X/></Button></header><footer><input placeholder="Send a message…"/><Heart/></footer></div></div>; }

function Composer({ draft, setDraft, publish, onClose }: { draft: string; setDraft: (value: string) => void; publish: () => void; onClose: () => void }) { return <div className="modal-layer sheet-layer" onMouseDown={(e) => e.currentTarget === e.target && onClose()}><section className="sheet composer"><div className="sheet-handle"/><header><Button variant="icon" onClick={onClose}><X/></Button><h2>Create post</h2><Button variant="default" onClick={publish} disabled={!draft.trim()}>Post</Button></header><div className="compose-body"><Avatar image={creatorImage}/><textarea autoFocus maxLength={280} placeholder="What’s alive in your sphere?" value={draft} onChange={(e) => setDraft(e.target.value)}/></div><div className="compose-tags">{["#Tech", "#Lifestyle", "#Campus", "#Creative"].map((tag) => <Button variant="chip" key={tag}>{tag}</Button>)}</div><footer><Button variant="icon" aria-label="Add photo"><ImageIcon/></Button><span>{draft.length}/280</span></footer></section></div>; }

function CommentSheet({ comment, setComment, onClose, onSend }: { comment: string; setComment: (value: string) => void; onClose: () => void; onSend: () => void }) { return <div className="modal-layer sheet-layer" onMouseDown={(e) => e.currentTarget === e.target && onClose()}><section className="sheet comments-sheet"><div className="sheet-handle"/><header><h2>Conversation</h2><Button variant="icon" onClick={onClose}><X/></Button></header><div className="sample-comment"><Avatar image={communityImage}/><p><strong>Maya James</strong>This energy is everything! Keep creating 🔥<small>12m · Reply</small></p></div><footer><Avatar image={creatorImage}/><input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Join the conversation…"/><Button variant="icon" onClick={onSend}><Send/></Button></footer></section></div>; }

function ShareSheet({ onClose }: { onClose: () => void }) { return <div className="modal-layer sheet-layer" onMouseDown={(e) => e.currentTarget === e.target && onClose()}><section className="sheet share-sheet"><div className="sheet-handle"/><header><h2>Share this post</h2><Button variant="icon" onClick={onClose}><X/></Button></header><div>{stories.slice(1, 5).map(([name, image]) => <button key={name}><Avatar image={image}/><span>{name}</span></button>)}</div><Button variant="outline" onClick={() => navigator.clipboard?.writeText(window.location.href)}><Share2/> Copy link</Button></section></div>; }

function InstallPrompt({ platform, onClose }: { platform: "ios" | "android"; onClose: () => void }) { return <aside className="install-prompt"><img src={appIcon} alt="PopeSphere"/><div><strong>Take PopeSphere with you</strong><p>{platform === "ios" ? "Tap Share, then ‘Add to Home Screen’ for the full app experience." : "Get the Android app for a faster, full-screen experience."}</p><div>{platform === "android" && <a href="https://github.com/Pope-Technologies/PopeSphere/releases/latest" target="_blank" rel="noreferrer">Download APK</a>}<button onClick={onClose}>Maybe later</button></div></div><button aria-label="Dismiss" onClick={onClose}><X/></button></aside>; }