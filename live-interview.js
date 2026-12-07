const statusBadge = document.getElementById("connectionStatus");
const statusText = document.getElementById("connectionStatusText");
const heroAvailability = document.getElementById("heroAvailabilityText");
const connectionNote = document.getElementById("aiConnectionNote");

if (statusBadge) statusBadge.dataset.state = "ready";
if (statusText) statusText.textContent = "Indian voice ready";
if (heroAvailability) heroAvailability.textContent = "20 interview rounds & 24 subjects · clear Indian English voice with matched lip sync.";
if (connectionNote) connectionNote.textContent = "Type or use the mic to practise your reply locally in your browser.";
