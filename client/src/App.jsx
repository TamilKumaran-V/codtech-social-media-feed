import { useCallback, useEffect, useState } from "react";
import { Heart, MessageCircle, Send, Trash2, Users, RefreshCw } from "lucide-react";

const API = "/api/posts";

function visitorKey() {
  let id = localStorage.getItem("codtechVisitorId");
  if (!id) {
    id = `visitor-${Math.random().toString(36).slice(2)}-${Date.now()}`;
    localStorage.setItem("codtechVisitorId", id);
  }
  return id;
}

function ago(value) {
  const seconds = Math.floor((Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return new Date(value).toLocaleDateString();
}

async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed.");
  return data;
}

export default function App() {
  const [posts, setPosts] = useState([]);
  const [name, setName] = useState(() => localStorage.getItem("codtechName") || "");
  const [content, setContent] = useState("");
  const [drafts, setDrafts] = useState({});
  const [openComments, setOpenComments] = useState({});
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const visitorId = visitorKey();

  const loadPosts = useCallback(async () => {
    try {
      setError("");
      setPosts(await api(API));
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadPosts(); }, [loadPosts]);

  function updateName(value) {
    setName(value);
    localStorage.setItem("codtechName", value);
  }

  async function createPost(event) {
    event.preventDefault();
    if (!name.trim() || !content.trim()) return setError("Enter your name and post content.");
    try {
      setPosting(true);
      setError("");
      const post = await api(API, { method: "POST", body: JSON.stringify({ author: name, content }) });
      setPosts((current) => [post, ...current]);
      setContent("");
    } catch (err) { setError(err.message); }
    finally { setPosting(false); }
  }

  async function likePost(id) {
    try {
      const updated = await api(`${API}/${id}/like`, {
        method: "POST", body: JSON.stringify({ visitorId })
      });
      setPosts((current) => current.map((post) => post._id === id ? updated : post));
    } catch (err) { setError(err.message); }
  }

  async function commentPost(event, id) {
    event.preventDefault();
    const text = (drafts[id] || "").trim();
    if (!name.trim() || !text) return setError("Enter your name and a comment.");
    try {
      const updated = await api(`${API}/${id}/comments`, {
        method: "POST", body: JSON.stringify({ author: name, text })
      });
      setPosts((current) => current.map((post) => post._id === id ? updated : post));
      setDrafts((current) => ({ ...current, [id]: "" }));
      setOpenComments((current) => ({ ...current, [id]: true }));
    } catch (err) { setError(err.message); }
  }

  async function removePost(id) {
    if (!window.confirm("Delete this post?")) return;
    try {
      await api(`${API}/${id}`, { method: "DELETE" });
      setPosts((current) => current.filter((post) => post._id !== id));
    } catch (err) { setError(err.message); }
  }

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark">C</span>connect<span className="brand-dot">.</span></a>
      <span className="topbar-note"><i /> Community feed</span>
    </header>

    <main className="layout">
      <aside className="intro">
        <div className="eyebrow">✦ &nbsp; YOUR COMMUNITY, YOUR SPACE</div>
        <h1>Share a little.<br /><span>Connect a lot.</span></h1>
        <p>A simple place to share what’s on your mind and see what everyone is talking about.</p>
        <div className="stat"><div className="stat-icon"><Users size={20} /></div><div><b>{posts.length}</b><small>{posts.length === 1 ? "community post" : "community posts"}</small></div></div>
        <div className="side-note">BUILT WITH THE MERN STACK<br /><span>CodTech Full Stack Internship</span></div>
      </aside>

      <section className="feed">
        <div className="feed-heading"><div><small>THE LATEST</small><h2>Community feed</h2></div><button className="refresh" onClick={loadPosts} title="Refresh feed"><RefreshCw size={17} /></button></div>
        {error && <div className="alert" role="alert">{error}<button onClick={() => setError("")}>×</button></div>}

        <form className="composer card" onSubmit={createPost}>
          <div className="composer-title"><div className="avatar avatar-you">{(name.trim()[0] || "Y").toUpperCase()}</div><div><b>Create a post</b><small>What would you like to share?</small></div></div>
          <input className="name-input" value={name} onChange={(e) => updateName(e.target.value)} maxLength="40" placeholder="Your name" aria-label="Your name" />
          <textarea value={content} onChange={(e) => setContent(e.target.value)} maxLength="1000" rows="4" placeholder="Write something worth sharing..." aria-label="Post content" />
          <div className="composer-bottom"><small>{content.length}/1000</small><button className="primary" disabled={posting || !name.trim() || !content.trim()}>{posting ? "Sharing..." : "Share post"} <Send size={15} /></button></div>
        </form>

        <div className="posts-label"><b>RECENT POSTS</b><span>{posts.length} total</span></div>
        {loading ? <div className="empty">Loading your feed...</div> :
          posts.length === 0 ? <div className="empty"><MessageCircle size={26} /><b>It’s quiet in here.</b><span>Be the first to share something with the community.</span></div> :
          <div className="posts">
            {posts.map((post) => {
              const liked = post.likedBy?.includes(visitorId);
              const commentsShown = !!openComments[post._id];
              return <article className="post card" key={post._id}>
                <div className="post-head"><div className="avatar">{(post.author?.[0] || "U").toUpperCase()}</div><div className="author"><b>{post.author}</b><small>{ago(post.createdAt)}</small></div><button className="delete" onClick={() => removePost(post._id)} title="Delete post" aria-label="Delete post"><Trash2 size={16} /></button></div>
                <p className="post-content">{post.content}</p>
                <div className="post-stats"><span>{post.likes} {post.likes === 1 ? "like" : "likes"}</span><button onClick={() => setOpenComments((s) => ({ ...s, [post._id]: !s[post._id] }))}>{post.comments?.length || 0} comments</button></div>
                <div className="actions"><button className={liked ? "action liked" : "action"} onClick={() => likePost(post._id)}><Heart size={17} fill={liked ? "currentColor" : "none"} />{liked ? "Liked" : "Like"}</button><button className="action" onClick={() => setOpenComments((s) => ({ ...s, [post._id]: !s[post._id] }))}><MessageCircle size={17} />Comment</button></div>
                {commentsShown && <div className="comments">
                  {(post.comments || []).map((comment) => <div className="comment" key={comment._id}><div className="comment-avatar">{comment.author[0]?.toUpperCase()}</div><div><b>{comment.author}</b><p>{comment.text}</p></div></div>)}
                  <form className="comment-form" onSubmit={(e) => commentPost(e, post._id)}><input value={drafts[post._id] || ""} onChange={(e) => setDrafts((s) => ({ ...s, [post._id]: e.target.value }))} maxLength="300" placeholder="Write a comment..." aria-label="Write a comment" /><button aria-label="Send comment"><Send size={16} /></button></form>
                </div>}
              </article>;
            })}
          </div>}
        <footer>CODTECH INTERNSHIP PROJECT <span>•</span> SOCIAL MEDIA FEED</footer>
      </section>
    </main>
  </div>;
}
