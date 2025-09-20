// ========== utility ==========
async function loadRooms() {
  const res = await fetch("rooms.json");
  return res.json();
}

function renderStars(rating) {
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}

// ========== render all rooms (rooms.html) ==========
async function renderRooms() {
  const rooms = await loadRooms();
  const container = document.getElementById("rooms-container");
  if (!container) return;

  container.innerHTML = rooms.map(room => {
    let carouselId = `carousel-${room.id}`;
    let carouselItems = room.images.map((img, i) => `
      <div class="carousel-item ${i === 0 ? "active" : ""}">
        <img src="${img}" class="d-block w-100" alt="${room.name} image ${i + 1}">
      </div>
    `).join("");

    let reviewsHtml = room.reviews && room.reviews.length
      ? room.reviews.map(r => `<div class="mb-2"><strong>${renderStars(r.rating)}</strong> – ${r.comment}</div>`).join("")
      : "<div class='text-muted'>No reviews yet.</div>";

    return `
      <div class="col-md-4 mb-4">
        <div class="card room-card shadow-sm h-100">
          <div id="${carouselId}" class="carousel slide" data-bs-ride="carousel">
            <div class="carousel-inner">${carouselItems}</div>
            <button class="carousel-control-prev" type="button" data-bs-target="#${carouselId}" data-bs-slide="prev">
              <span class="carousel-control-prev-icon" aria-hidden="true"></span>
              <span class="visually-hidden">Previous</span>
            </button>
            <button class="carousel-control-next" type="button" data-bs-target="#${carouselId}" data-bs-slide="next">
              <span class="carousel-control-next-icon" aria-hidden="true"></span>
              <span class="visually-hidden">Next</span>
            </button>
          </div>
          <div class="card-body d-flex flex-column">
            <h5 class="mb-1">${room.name}</h5>
            <div class="text-muted mb-2 small">${room.description.substring(0, 90)}...</div>
            <div class="fw-bold text-primary mb-3">$${room.price}/night</div>
            <div class="mt-auto">
              <a href="room.html?id=${room.id}" class="btn btn-outline-primary btn-sm me-2">View Details</a>
              <a href="booking.html" class="btn btn-success btn-sm">Book Now</a>
            </div>
            <hr class="my-3">
            <h6 class="mb-2">Reviews</h6>
            <div class="reviews">${reviewsHtml}</div>
            <form class="review-form mt-3" data-roomid="${room.id}">
              <label class="form-label">Leave a review</label>
              <select class="form-select rating-select mb-2" required>
                <option value="5">★★★★★</option>
                <option value="4">★★★★☆</option>
                <option value="3">★★★☆☆</option>
                <option value="2">★★☆☆☆</option>
                <option value="1">★☆☆☆☆</option>
              </select>
              <textarea class="form-control comment-input mb-2" rows="2" placeholder="Your comment" required></textarea>
              <button class="btn btn-primary btn-sm">Submit</button>
            </form>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

// ========== render single room page (room.html?id=...) ==========
async function renderSingleRoom() {
  const params = new URLSearchParams(window.location.search);
  const roomId = params.get("id");
  if (!roomId) return;
  const rooms = await loadRooms();
  const room = rooms.find(r => r.id == roomId);
  if (!room) {
    document.getElementById("room-details").innerHTML = "<p>Room not found.</p>";
    return;
  }

  const carouselId = `carousel-single-${room.id}`;
  const carouselItems = room.images.map((img, i) => `
    <div class="carousel-item ${i === 0 ? "active" : ""}">
      <img src="${img}" class="d-block w-100" alt="${room.name} image ${i + 1}">
    </div>
  `).join("");

  const thumbnails = room.images.map((img, i) => `
    <div class="col-3 col-4-sm mb-2">
      <img src="${img}" class="img-fluid thumb" data-index="${i}" alt="thumbnail ${i + 1}">
    </div>
  `).join("");

  const reviewsHtml = room.reviews && room.reviews.length
    ? room.reviews.map(r => `<div class="review-bubble"><strong>${renderStars(r.rating)}</strong><div class="mt-1">${r.comment}</div></div>`).join("")
    : "<div class='text-muted'>No reviews yet.</div>";

  // Layout: left = images, right = details
  document.getElementById("room-details").innerHTML = `
    <div class="row g-4">
      <div class="col-lg-7">
        <div class="room-card p-3">
          <div id="${carouselId}" class="carousel slide main-carousel" data-bs-ride="false">
            <div class="carousel-inner">${carouselItems}</div>
            <button class="carousel-control-prev" type="button" data-bs-target="#${carouselId}" data-bs-slide="prev">
              <span class="carousel-control-prev-icon" aria-hidden="true"></span>
              <span class="visually-hidden">Previous</span>
            </button>
            <button class="carousel-control-next" type="button" data-bs-target="#${carouselId}" data-bs-slide="next">
              <span class="carousel-control-next-icon" aria-hidden="true"></span>
              <span class="visually-hidden">Next</span>
            </button>
          </div>

          <div class="row thumbnail-row mt-3" id="thumbs-${room.id}">
            ${thumbnails}
          </div>
        </div>
      </div>

      <div class="col-lg-5">
        <div class="room-card p-4">
          <h2 class="room-title mb-1">${room.name}</h2>
          <div class="text-muted mb-3">${room.shortDescription ?? room.description.substring(0, 120)}</div>
          <div class="room-price mb-3">$${room.price}/night</div>

          <div class="sticky-book mb-3">
            <a href="booking.html?room=${room.id}" class="btn btn-lg btn-success w-100">Book Now</a>
          </div>

          <hr>
          <h5 class="mb-3">Customer reviews</h5>
          <div class="reviews">${reviewsHtml}</div>

          <form class="review-form mt-4" data-roomid="${room.id}">
            <label class="form-label fw-bold">Leave a review</label>
            <select class="form-select rating-select mb-2" required>
              <option value="5">★★★★★</option>
              <option value="4">★★★★☆</option>
              <option value="3">★★★☆☆</option>
              <option value="2">★★☆☆☆</option>
              <option value="1">★☆☆☆☆</option>
            </select>
            <textarea class="form-control comment-input mb-3" rows="3" placeholder="Share your experience" required></textarea>
            <button class="btn btn-primary">Submit review</button>
          </form>
        </div>
      </div>
    </div>
  `;

  // --- attach thumbnail click listeners to control carousel ---
  const carouselEl = document.getElementById(carouselId);
  // get/create instance safely
  let carouselObj = bootstrap.Carousel.getInstance(carouselEl);
  if (!carouselObj) carouselObj = new bootstrap.Carousel(carouselEl, { ride: false });

  // mark selected thumbnail on load
  function markSelected(index) {
    document.querySelectorAll(`#thumbs-${room.id} .thumb`).forEach(t => t.classList.remove('selected'));
    const sel = document.querySelector(`#thumbs-${room.id} .thumb[data-index="${index}"]`);
    if (sel) sel.classList.add('selected');
  }

  markSelected(0);

  document.querySelectorAll(`#thumbs-${room.id} .thumb`).forEach(el => {
    el.addEventListener('click', (ev) => {
      const idx = Number(el.dataset.index);
      carouselObj.to(idx);
      markSelected(idx);
    });
  });

  // update thumbnail selection when carousel slides (if user uses controls)
  carouselEl.addEventListener('slid.bs.carousel', function (ev) {
    const activeIndex = ev.to ?? Array.from(ev.target.querySelectorAll('.carousel-item')).findIndex(it => it.classList.contains('active'));
    markSelected(activeIndex);
  });
}

// ========== review form handling (placeholder for Firebase) ==========
document.addEventListener("submit", function (e) {
  if (e.target.classList.contains("review-form")) {
    e.preventDefault();

    const roomId = e.target.getAttribute("data-roomid");
    const rating = e.target.querySelector(".rating-select")?.value;
    const comment = e.target.querySelector(".comment-input")?.value;

    // Temporary UX feedback — later: push to Firebase and re-render or update DOM
    alert("Thanks! Your review was recorded locally for now.\n\nRating: " + rating + "\nComment: " + (comment || ""));

    // reset form
    e.target.reset();
    return false;
  }
}, true);

// ========== booking form handling (placeholder) ==========
const bookingForm = document.getElementById("booking-form");
if (bookingForm) {
  bookingForm.addEventListener("submit", function (e) {
    e.preventDefault();
    alert("Booking confirmed! (integration with backend later)");
    bookingForm.reset();
  });
}

// ========== initialization ==========
if (document.getElementById("rooms-container")) {
  renderRooms();
}
if (document.getElementById("room-details")) {
  renderSingleRoom();
}
