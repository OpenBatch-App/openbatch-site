/* Credits every photograph when the site is built, so none can go out without it. A photograph is a .jpg directly in img/.
   The words are `photoCredit` in src/_data/site.json. For a photograph by someone else, put data-credit="Photo: Name" on its <img>.
   David Landrey's portraits are left alone. The Platform and OpenFieldVoice have layouts of their own and carry the words themselves. */
const { photoCredit } = require('../src/_data/site.json');
const PHOTO = /^\/img\/(?!dave-landrey)[^/]+\.jpe?g$/;

module.exports = document => {
  for (const img of document.querySelectorAll('img')) {
    if (!PHOTO.test(img.getAttribute('src') || '')) continue;
    const small = document.createElement('small');
    small.className = 'pcr'; small.dataset.pagefindIgnore = ''; small.textContent = img.dataset.credit || photoCredit;
    /* where the caption lies on the photograph, the credit is its second line; elsewhere it is a small label in the corner */
    const caption = img.closest('figure.photo, .fp-photos figure')?.querySelector('figcaption');
    if (caption) { caption.append(' ', small); continue }
    const box = document.createElement('span');
    box.className = 'pcw'; img.replaceWith(box); box.append(img, small);
  }
  /* the moving photographs show one caption at a time (field-photos/scene.js) */
  const cap = document.querySelector('.hp .fp-cap');
  if (cap) cap.innerHTML = document.querySelector('.hp .fp-photos figcaption').innerHTML;
};
module.exports.PHOTO = PHOTO;
