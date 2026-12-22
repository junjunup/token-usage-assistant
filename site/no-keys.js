// Only in the web demo: a key typed into a web page is a bad habit, even one that sends nothing. Key fields stay shut.
new MutationObserver(() => {
  for (const field of document.querySelectorAll('input[type="password"]:not([data-shut])')) {
    field.dataset.shut = '';
    field.disabled = true;
    field.placeholder = /[?&]lang=en/.test(location.search) ? 'Not in the web demo' : '网页演示里不能填 Key';
  }
}).observe(document, { childList: true, subtree: true });
