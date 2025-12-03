const presentationElement = document.querySelector(".presentation");
const slides = Array.from(presentationElement.children);

export const presentation = {
  root: presentationElement,
  slides,
  get currentSlideId() {
    const slideIndex = this.slides.findIndex(
      (slide) => slide.getBoundingClientRect().x === 0,
    );
    return slideIndex + 1;
  },
  goToSlide(slideId, replace) {
    navigation.navigate(
      `/slides/${slideId}`,
      replace
        ? {
            history: "replace",
          }
        : {},
    );
  },
  goToNextSlide() {
    const nextSlideId = this.currentSlideId + 1;
    if (nextSlideId <= this.slides.length) {
      this.goToSlide(nextSlideId);
    }
  },
  goToPreviousSlide() {
    const previousSlideId = this.currentSlideId - 1;
    if (previousSlideId > 0) {
      this.goToSlide(previousSlideId);
    }
  },
};