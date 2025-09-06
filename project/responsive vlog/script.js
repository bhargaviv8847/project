// Responsive menu
const menuBtn = document.getElementById('menuBtn');
const menu = document.getElementById('menu');
menuBtn.onclick = () => menu.classList.toggle('open');

// Page navigation
function showPage(id) {
  ['home','about','contact'].forEach(page => {
    document.getElementById(page).style.display = (page === id) ? 'block' : 'none';
  });
}
// Initial load: show home
showPage('home');

// Posts using localStorage
function getPosts() {
  return JSON.parse(localStorage.getItem("blogPosts") || "[]");
}
function savePosts(posts) {
  localStorage.setItem("blogPosts", JSON.stringify(posts));
}
function renderPosts(filter="") {
  const postsSection = document.getElementById('home');
  let posts = getPosts();
  if (filter && filter.trim()) {
    filter = filter.toLowerCase();
    posts = posts.filter(p =>
      p.title.toLowerCase().includes(filter) ||
      p.body.toLowerCase().includes(filter) ||
      p.category.toLowerCase().includes(filter)
    );
  }
  postsSection.innerHTML = posts.length ? "" : "<p>No blog posts found.</p>";
  posts.forEach((post, idx) => {
    postsSection.innerHTML += `
      <div class='blog-card'>
        <span class="category">${post.category}</span>
        <h2><a href="#" onclick="openPost(${idx})">${post.title}</a></h2>
        <div class="blog-meta">${new Date(post.date).toLocaleString()} 
          <button class="delete" onclick="deletePost(${idx})">Delete</button>
        </div>
        <p>${post.body.slice(0,80)}...</p>
      </div>
    `;
  });
}
function addPost(pt, pc, pb) {
  const posts = getPosts();
  posts.unshift({
    title: pt, category: pc, body: pb, date: new Date(), comments: []
  });
  savePosts(posts);
  renderPosts(document.getElementById('search').value);
}

// Modal logic for posts
const modal = document.getElementById('modal');
document.getElementById('openModal').onclick = ()=> modal.style.display='block';
document.getElementById('closeModal').onclick = ()=> modal.style.display='none';
window.onclick = e => { if (e.target === modal) modal.style.display = 'none'; }
document.getElementById('postForm').onsubmit = function(e){
  e.preventDefault();
  addPost(
    document.getElementById('postTitle').value,
    document.getElementById('postCategory').value,
    document.getElementById('postBody').value
  );
  modal.style.display = 'none'; this.reset();
};

function deletePost(idx) {
  if (!confirm("Delete this post?")) return;
  const posts = getPosts();
  posts.splice(idx,1);
  savePosts(posts);
  renderPosts(document.getElementById('search').value);
}

// Live search
document.getElementById('search').addEventListener('input', e=>
  renderPosts(e.target.value)
);

// Post details modal & comments
window.openPost = function(idx) {
  const posts = getPosts();
  const post = posts[idx];
  document.getElementById('modalPostTitle').innerText = post.title;
  document.getElementById('modalPostMeta').innerHTML = post.category + " | " + new Date(post.date).toLocaleString();
  document.getElementById('modalPostBody').innerText = post.body;
  renderComments(idx);
  document.getElementById('postModal').style.display = 'block';
  // Comment submit handler
  const commentForm = document.getElementById('commentForm');
  commentForm.onsubmit = function(e) {
    e.preventDefault();
    const commentInput = document.getElementById('commentInput');
    if (commentInput.value.trim()) {
      post.comments.push(commentInput.value);
      savePosts(posts);
      renderComments(idx);
      commentInput.value = '';
    }
  };
};
document.getElementById('closePostModal').onclick = ()=>
  document.getElementById('postModal').style.display='none';
window.onclick = function(event) {
  if (event.target === modal)
    modal.style.display = 'none';
  if (event.target === document.getElementById('postModal'))
    document.getElementById('postModal').style.display = 'none';
};

function renderComments(idx) {
  const posts = getPosts();
  const post = posts[idx];
  const commentsUl = document.getElementById('commentsList');
  commentsUl.innerHTML = "";
  if (post.comments.length) {
    post.comments.forEach(c => {
      const li = document.createElement('li'); li.innerText = c; commentsUl.appendChild(li);
    });
  } else {
    commentsUl.innerHTML = "<li>No comments yet.</li>";
  }
}

// Initial render
renderPosts();
