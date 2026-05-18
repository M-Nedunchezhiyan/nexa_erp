// NexaERP Global Customizations
frappe.ready(function() {
  // Set app title in browser tab
  document.title = document.title.replace('Frappe', 'NexaERP');

  // Add NexaERP badge to navbar
  if ($('.navbar-brand').length) {
    $('.navbar-brand').attr('title', 'NexaERP');
  }
});
