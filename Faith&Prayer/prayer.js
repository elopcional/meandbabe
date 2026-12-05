
import { supabase } from "./supabase.js";

// If supabase.js is in this same folder, use:
// import { supabase } from "./supabase.js";

const postForm = document.getElementById("faithPostForm");
const feed = document.getElementById("faithFeed");
const postStatus = document.getElementById("postStatus");
const publishButton = document.getElementById("publishPost");

const authorNameInput = document.getElementById("authorName");
const postTypeInput = document.getElementById("postType");
const verseInput = document.getElementById("verseReference");
const titleInput = document.getElementById("postTitle");
const contentInput = document.getElementById("postContent");

let currentUser = null;

const typeLabels = {
    prayer: "🙏 Prayer request",
    bible_reflection: "📖 Bible reflection",
    message: "💌 Message",
    gratitude: "❤️ Gratitude",
    testimony: "✨ Testimony"
};

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;

    return element;
}

async function checkLogin() {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
        postForm.hidden = true;
        feed.textContent =
            "Please log in to your Our Little World account to use our Prayer Room.";
        return false;
    }

    currentUser = data.user;
    return true;
}

// Load posts and their comments
async function loadFaithFeed() {
    feed.textContent = "Loading our shared moments...";

    const { data: posts, error } = await supabase
        .from("faith_entries")
        .select(`
            id,
            created_by,
            author_name,
            title,
            content,
            entry_type,
            verse_reference,
            created_at
        `)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Loading posts failed:", error);
        feed.textContent =
            "We could not load your posts. Please check your connection and permissions.";
        return;
    }

    feed.replaceChildren();

    if (!posts || posts.length === 0) {
        feed.appendChild(
            createElement(
                "p",
                "faith-empty",
                "No shared moments yet. Write the first prayer or message ❤️"
            )
        );
        return;
    }

    const postIds = posts.map(post => post.id);

    const { data: comments, error: commentsError } = await supabase
        .from("faith_comments")
        .select("id, post_id, created_by, author_name, content, created_at")
        .in("post_id", postIds)
        .order("created_at", { ascending: true });

    if (commentsError) {
        console.error("Loading comments failed:", commentsError);
    }

    for (const post of posts) {
        const card = createElement("article", "faith-post");

        card.appendChild(
            createElement(
                "div",
                "faith-post-meta",
                `${typeLabels[post.entry_type] || "Shared moment"} · ${post.author_name} · ${new Date(post.created_at).toLocaleString()}`
            )
        );

        card.appendChild(createElement("h3", "", post.title));

        if (post.verse_reference) {
            card.appendChild(
                createElement("div", "faith-verse", post.verse_reference)
            );
        }

        card.appendChild(
            createElement("p", "faith-post-content", post.content)
        );

        const commentSection = createElement("div", "faith-comments");
        commentSection.appendChild(
            createElement("h4", "", "Comments ❤️")
        );

        const postComments = (comments || []).filter(
            comment => comment.post_id === post.id
        );

        for (const comment of postComments) {
            const commentCard = createElement("div", "faith-comment");

            commentCard.appendChild(
                createElement(
                    "small",
                    "",
                    `${comment.author_name} · ${new Date(comment.created_at).toLocaleString()}`
                )
            );

            commentCard.appendChild(
                createElement("p", "", comment.content)
            );

            commentSection.appendChild(commentCard);
        }

        // Comment form for this post
        const commentForm = createElement("form", "faith-comment-form");

        const commentInput = createElement("textarea");
        commentInput.placeholder = "Write an encouraging comment...";
        commentInput.maxLength = 2000;
        commentInput.required = true;
        commentInput.rows = 2;

        const commentButton = createElement("button", "");
        commentButton.type = "submit";
        commentButton.textContent = "Send comment ❤️";

        const commentStatus = createElement("p");

        commentForm.append(commentInput, commentButton, commentStatus);

        commentForm.addEventListener("submit", async event => {
            event.preventDefault();

            if (!currentUser) {
                commentStatus.textContent = "Please log in first.";
                return;
            }

            const name = authorNameInput.value.trim();
            const content = commentInput.value.trim();

            if (!name || !content) {
                commentStatus.textContent = "Please enter your name and comment.";
                return;
            }

            commentButton.disabled = true;
            commentStatus.textContent = "Sending comment...";

            const { error } = await supabase
                .from("faith_comments")
                .insert({
                    post_id: post.id,
                    created_by: currentUser.id,
                    author_name: name,
                    content: content
                });

            if (error) {
                console.error("Comment error:", error);
                commentStatus.textContent =
                    "Could not send comment: " + error.message;
                commentButton.disabled = false;
                return;
            }

            await loadFaithFeed();
        });

        commentSection.appendChild(commentForm);
        card.appendChild(commentSection);
        feed.appendChild(card);
    }
}

// Publish a new prayer, message, reflection, etc.
postForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (!currentUser) {
        postStatus.textContent = "Please log in first.";
        return;
    }

    const authorName = authorNameInput.value.trim();
    const title = titleInput.value.trim();
    const content = contentInput.value.trim();
    const entryType = postTypeInput.value;
    const verseReference = verseInput.value.trim();

    if (!authorName || !title || !content) {
        postStatus.textContent = "Please complete the required fields.";
        return;
    }

    publishButton.disabled = true;
    postStatus.textContent = "Publishing your post...";

    const { error } = await supabase
        .from("faith_entries")
        .insert({
            created_by: currentUser.id,
            author_name: authorName,
            title: title,
            content: content,
            entry_type: entryType,
            verse_reference: verseReference || null
        });

    if (error) {
        console.error("Publishing error:", error);
        postStatus.textContent = "Could not publish: " + error.message;
        publishButton.disabled = false;
        return;
    }

    postForm.reset();
    authorNameInput.value = authorName;

    postStatus.textContent = "Your post has been shared successfully ❤️";
    publishButton.disabled = false;

    await loadFaithFeed();
});

// Start the Prayer Room
async function startFaithRoom() {
    const loggedIn = await checkLogin();

    if (loggedIn) {
        await loadFaithFeed();
    }
}

startFaithRoom();

// Refresh login state when the authentication session changes
supabase.auth.onAuthStateChange((_event, session) => {
    currentUser = session?.user || null;

    if (currentUser) {
        postForm.hidden = false;
        loadFaithFeed();
    } else {
        postForm.hidden = true;
        feed.textContent = "Please log in to view your Prayer Room.";
    }
});

import { supabase } from "./supabase.js";

console.log("Prayer Room connected to Supabase!");