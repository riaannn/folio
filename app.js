var USER = 'riaannn';
var REPO = 'folio';
var API = atob('aHR0cHM6Ly9hcGkuZ2l0aHViLmNvbQ==');

// 1. Live Clock
function updateClock() {
  var time = new Date().toLocaleTimeString('en-US', {
    timeZone: 'America/Chicago',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  }).toLowerCase();
  document.getElementById('live-clock').textContent = time + ' central time';
}
setInterval(updateClock, 1000);
updateClock();

// 2. Tab Navigation
document.querySelectorAll('.nav-link').forEach(function(link) {
  link.addEventListener('click', function() {
    document.querySelectorAll('.nav-link, .tab-view').forEach(function(el) {
      el.classList.remove('active');
    });
    link.classList.add('active');
    var target = link.dataset.target;
    document.getElementById(target).classList.add('active');
    if (target === 'notes') closeNote();
  });
});

// 3. Auto-fetch files from /projects folder
async function loadProjects() {
  var box = document.getElementById('projects-list');
  try {
    var res = await fetch(API + '/repos/' + USER + '/' + REPO + '/contents/projects');
    if (!res.ok) throw new Error();
    var files = await res.json();
    box.innerHTML = files.map(function(f) {
      return '<div class="item-card">' +
        '<h3><a href="' + f.html_url + '" target="_blank">' + f.name + '</a></h3>' +
        '<div class="item-meta">projects/' + f.name + '</div>' +
      '</div>';
    }).join('');
  } catch (e) {
    box.innerHTML = '<p class="empty-state">could not load projects.</p>';
  }
}

// 4. Auto-fetch files from /notes folder
async function loadNotes() {
  var box = document.getElementById('notes-list');
  try {
    var res = await fetch(API + '/repos/' + USER + '/' + REPO + '/contents/notes');
    if (!res.ok) throw new Error();
    var files = await res.json();
    box.innerHTML = '';
    files.forEach(function(f) {
      var title = f.name.replace(/\.[^/.]+$/, '');
      var card = document.createElement('div');
      card.className = 'item-card clickable';
      card.innerHTML = '<h3>' + title + '</h3><div class="item-meta">' + f.name + '</div>';
      card.onclick = function() { openNote(title, f.download_url); };
      box.appendChild(card);
    });
  } catch (e) {
    box.innerHTML = '<p class="empty-state">could not load notes.</p>';
  }
}

async function openNote(title, url) {
  document.getElementById('notes-list-view').style.display = 'none';
  document.getElementById('note-reader').style.display = 'block';
  document.getElementById('note-title').textContent = title;
  var body = document.getElementById('note-body');
  body.textContent = 'loading...';
  var res = await fetch(url);
  body.textContent = await res.text();
}

function closeNote() {
  document.getElementById('notes-list-view').style.display = 'block';
  document.getElementById('note-reader').style.display = 'none';
}
document.getElementById('close-note').onclick = closeNote;

// 5. Interactive Caesar Cipher (Encrypt, Decrypt, Brute Force)
function shiftText(str, shift) {
  return str.split('').map(function(ch) {
    var code = ch.charCodeAt(0);
    if (code >= 97 && code <= 122) return String.fromCharCode((((code - 97 + shift) % 26) + 26) % 26 + 97);
    if (code >= 65 && code <= 90) return String.fromCharCode((((code - 65 + shift) % 26) + 26) % 26 + 65);
    return ch;
  }).join('');
}

function runBrowserCipher() {
  var text = document.getElementById('cipher-input').value;
  var mode = document.getElementById('cipher-mode').value;
  var key = parseInt(document.getElementById('cipher-key').value, 10) || 1;
  var out = document.getElementById('cipher-output');

  if (!text) {
    out.textContent = 'please enter a message first.';
    return;
  }
  if (mode === 'encrypt') {
    out.textContent = shiftText(text, key);
  } else if (mode === 'decrypt') {
    out.textContent = shiftText(text, -key);
  } else {
    var lines = [];
    for (var k = 1; k <= 25; k++) {
      lines.push('Key ' + k + ': ' + shiftText(text, -k));
    }
    out.textContent = lines.join('\n');
  }
}

document.getElementById('run-cipher-btn').onclick = runBrowserCipher;

loadProjects();
loadNotes();
