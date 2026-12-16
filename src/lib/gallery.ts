// Frame width / height, independent of the catalog. Desktop historically
// used the inverse rounded to three decimals for the common row height.
export const frameRatio = 2617 / 3708;
export const cardPercent = 86;
export const galleryStyle = {
  '--gallery-ratio': frameRatio,
  '--cover-height-ratio': Number((1 / frameRatio).toFixed(3)),
  '--carousel-card-width': `${cardPercent}%`,
};

// Match the layout switches in global.css.
export const carouselBreakpoint = { featured: 768, illustrations: 640 };
