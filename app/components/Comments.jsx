"use client";

import { useState, useEffect } from "react";
import {
  MessageCircle,
  Send,
  User,
  Calendar,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";

export default function Comments({ postId }) {
  const [comments, setComments] = useState([]);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const loadComments = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/comments/${postId}`);
      if (res.ok) {
        const data = await res.json();
        setComments(Array.isArray(data) ? data : data?.data || []);
      } else {
        setComments([]);
      }
    } catch (err) {
      console.error("Error loading comments:", err);
      setComments([]);
    }
  };

  useEffect(() => {
    if (postId) loadComments();
  }, [postId]);

  const submitComment = async (e) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) return;

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await fetch(`${API_BASE}/api/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          post_id: postId,
          name: name.trim(),
          comment: comment.trim(),
        }),
      });

      if (res.ok) {
        setName("");
        setComment("");
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
        await loadComments();
      } else {
        const errData = await res.json().catch(() => ({}));
        setError(
          errData.message ||
            "Failed to post comment. Please try again."
        );
      }
    } catch (err) {
      console.error("Error posting comment:", err);
      setError("Failed to post comment. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const formatCommentDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    const diffInDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="">
        <div className="flex items-center gap-3 mt-2">
          <MessageCircle className="w-6 h-6 text-blue-600" />
          <h3 className="text-2xl md:text-3xl font-black text-gray-900">
            Comments & Discussion
          </h3>
        </div>
        <p className="text-gray-600 text-sm">
          {comments.length} {comments.length === 1 ? "comment" : "comments"}
        </p>
      </div>

      {/* Add Comment Form */}
      <form onSubmit={submitComment} className="mb-10 p-6 rounded-xl">
        <h4 className="text-lg font-bold text-gray-900 mb-4">
          Leave a Comment
        </h4>

        {/* Success Message */}
        {success && (
          <div className="mb-4 flex items-center gap-3 p-4 bg-green-100 border border-green-300 rounded-lg">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            <p className="text-sm font-semibold text-green-800">
              Comment posted successfully!
            </p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-4 flex items-center gap-3 p-4 bg-red-100 border border-red-300 rounded-lg">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-sm font-semibold text-red-800">{error}</p>
          </div>
        )}

        <div className="space-y-4">
          {/* Name Input */}
          <div>
            <label className="block text-lg font-semibold text-gray-700 mb-2">
              Your Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-sm pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:outline-none transition-colors duration-200 font-medium"
                required
              />
            </div>
          </div>

          {/* Comment Textarea */}
          <div>
            <label className="block text-lg font-semibold text-gray-700 mb-2">
              Your Comment
            </label>
            <textarea
              placeholder="Share your thoughts and join the discussion..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full text-sm px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:outline-none transition-colors duration-200 font-medium resize-none"
              rows={4}
              required
            />
            <p className="text-xs text-gray-500 mt-2">
              {comment.length} characters
            </p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || !name.trim() || !comment.trim()}
            className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-bold text-white text-base transition-all duration-200 ${
              loading || !name.trim() || !comment.trim()
                ? "bg-gray-400 cursor-not-allowed opacity-60"
                : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl hover:scale-105"
            }`}
          >
            <Send className="w-5 h-5" />
            {loading ? "Posting..." : "Post Comment"}
          </button>
        </div>
      </form>

      {/* Comments List */}
      <div className="space-y-0">
        {comments.length === 0 ? (
          <div className="text-center py-12 rounded-xl bg-gradient-to-br from-gray-50 to-slate-50 border-2 border-dashed border-gray-300">
            <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 font-semibold">No comments yet.</p>
            <p className="text-sm text-gray-500 mt-1">
              Be the first to share your thoughts!
            </p>
          </div>
        ) : (
          comments.map((c, idx) => (
            <div
              key={c.id}
              className="group p-5 rounded-lg border-2 border-gray-200 transition-all duration-200"
            >
              {/* Comment Header */}
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                    {c.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 group-hover:text-blue-700 transition-colors duration-200">
                      {c.name}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Calendar className="w-3 h-3" />
                      {formatCommentDate(c.created_at)}
                    </div>
                  </div>
                </div>
                <div className="text-xs font-semibold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                  #{idx + 1}
                </div>
              </div>

              {/* Comment Body */}
              <p className="text-gray-700 leading-relaxed text-base whitespace-pre-wrap break-words">
                {c.comment}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Load More Button */}
      {comments.length > 0 && comments.length % 10 === 0 && (
        <div className="mt-8 text-center">
          <button className="px-6 py-3 rounded-lg border-2 border-blue-600 text-blue-600 font-bold hover:bg-blue-50 transition-all duration-200">
            Load More Comments
          </button>
        </div>
      )}
    </div>
  );
}