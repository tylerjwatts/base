const AOS = require("aos");
require("select2");

jQuery(document).ready(function ($) {
  const selectOptions = {
    minimumResultsForSearch: Infinity,
    placeholder: "Select",
  };
  $("select").select2(selectOptions);

  // Define your SVG HTML as a string for a downward facing chevron
  var customSvgArrow = `
    <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="9.657" height="5.458" viewBox="0 0 9.657 5.458">
      <defs>
        <clipPath id="clip-path">
          <rect id="Rectangle_245" data-name="Rectangle 245" width="9.657" height="5.458" fill="currentColor"/>
        </clipPath>
      </defs>
      <g id="Group_38135" data-name="Group 38135" transform="translate(9.657 5.458) rotate(180)">
        <g id="Group_932" data-name="Group_932" clip-path="url(#clip-path)">
          <path id="Path_273" data-name="Path 273" d="M1.075,5.274,4.829,1.52,8.582,5.274a.63.63,0,1,0,.891-.891l-4.2-4.2a.631.631,0,0,0-.891,0l-4.2,4.2a.63.63,0,0,0,.891.891" transform="translate(0 0)" fill="currentColor"/>
        </g>
      </g>
    </svg>
  `;

  // Delay appending the SVG to ensure Select2 elements are fully initialized
  setTimeout(function () {
    $(
      ".select2-container--default .select2-selection--single, .select2-container--default .select2-selection--multiple"
    ).each(function () {
      var wrapper = document.createElement("div");
      wrapper.innerHTML = customSvgArrow;
      wrapper.style.position = "absolute";
      wrapper.style.top = "50%";
      wrapper.style.right = "15px";
      wrapper.style.transform = "translateY(-50%)";
      wrapper.style.display = "flex";
      wrapper.style.alignItems = "center";
      wrapper.style.justifyContent = "center";

      // Ensures the custom arrow is correctly positioned within Select2
      this.style.position = "relative";
      this.appendChild(wrapper);
    });

    $(document).ready(function () {
      const hash = window.location.hash;
      if (hash) {
        const $targetElement = $(hash);
        if ($targetElement.length) {
          var offset = -5 * 16; // Convert 5rem to pixels (assuming 1rem = 16px)
          var targetPosition = $targetElement.offset().top + offset;
          $("html, body").animate(
            { scrollTop: targetPosition },
            800 // Duration of the scroll in milliseconds
          );
        }
      }
    });
  }, 100); // Adjust delay as necessary
});

jQuery(window).on("load", function () {
  AOS.init({
    duration: 700,
    once: true,
  });

  window.AOS = AOS;
});
