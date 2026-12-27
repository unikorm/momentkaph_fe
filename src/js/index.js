import { GALLERY_REVIEWS } from './data/reviews.js';
import { wireCarousel } from './carousel.js';

function reviewNode({ content, author }) {
    const body = document.createElement('div');
    body.append(textNode('p', '', content));

    const el = document.createElement('div');
    el.className = 'review';
    el.append(
        textNode('span', 'review-header', '---'),
        body,
        textNode('span', 'review-bottom', '---'),
        textNode('p', 'review-author', author),
    );
    return el;
}

function textNode(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    el.textContent = text;
    return el;
}

function wireReviews() {
    const root = document.querySelector('.reviews');
    if (!root) return;

    const list = root.querySelector('.reviews-list');
    list.replaceChildren(...GALLERY_REVIEWS.map(reviewNode));

    wireCarousel(root, list, '.review');
}

wireReviews();