/** Rola só a caixa, sem mexer na página, até o item ficar à vista. */
export function keepInView(box: HTMLElement, item: HTMLElement) {
  const b = box.getBoundingClientRect();
  const i = item.getBoundingClientRect();
  if (i.top < b.top) box.scrollTop += i.top - b.top;
  else if (i.bottom > b.bottom) box.scrollTop += i.bottom - b.bottom;
  if (i.left < b.left) box.scrollLeft += i.left - b.left;
  else if (i.right > b.right) box.scrollLeft += i.right - b.right;
}
