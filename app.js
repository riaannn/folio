var USER = 'riaannn';
var REPO = 'folio';
var API = atob('aHR0cHM6Ly9hcGkuZ2l0aHViLmNvbQ==');
var DEFAULT_GITHUB = atob('aHR0cHM6Ly9naXRodWIuY29tL3JpYWFubm4vZm9saW8vYmxvYi9tYWluL3Byb2plY3RzL0NhZXNhckNpcGhlci5weQ==');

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
    if (target === 'projects') closeProject();
  });
});

// 3. Auto-fetch text from /about folder
async function loadAbout() {
  var body = document.getElementById('about-body');
  try {
    var res = await fetch(API + '/repos/' + USER + '/' + REPO + '/contents/about');
    if (!res.ok) throw new Error();
    var files = await res.json();
    if (!files.length) throw new Error();
    var textRes = await fetch(files[0].download_url);
    body.textContent = await textRes.text();
  } catch (e) {
    body.innerHTML = '<p class="empty-state">add a .txt file inside an /about folder in your repo to display text here.</p>';
  }
}

// 4. Projects List & Detail Reader
var defaultCard = document.getElementById('default-caesar-card');
if (defaultCard) {
  defaultCard.onclick = function() {
    openProject('CaesarCipher.py', 'CaesarCipher', DEFAULT_GITHUB);
  };
}

async function loadProjects() {
  var box = document.getElementById('projects-list');
  try {
    var res = await fetch(API + '/repos/' + USER + '/' + REPO + '/contents/projects');
    if (!res.ok) throw new Error();
    var files = await res.json();
    if (!files.length) return;
    box.innerHTML = '';
    files.forEach(function(f) {
      var title = f.name.replace(/\.[^/.]+$/, '');
      var card = document.createElement('div');
      card.className = 'item-card clickable';
      card.innerHTML = '<h3>' + title + '</h3><div class="item-meta">projects/' + f.name + '</div>';
      card.onclick = function() { openProject(f.name, title, f.html_url); };
      box.appendChild(card);
    });
  } catch (e) {
    // Keeps the default CaesarCipher card if API rate limit is hit
  }
}

function openProject(fileName, title, githubUrl) {
  document.getElementById('projects-list-view').style.display = 'none';
  document.getElementById('project-reader').style.display = 'block';
  document.getElementById('project-title').textContent = title;
  document.getElementById('project-github-btn').href = githubUrl;

  var demoBox = document.getElementById('caesar-demo-box');
  if (fileName.toLowerCase().indexOf('caesar') !== -1) {
    demoBox.style.display = 'block';
  } else {
    demoBox.style.display = 'none';
  }
}

function closeProject() {
  document.getElementById('projects-list-view').style.display = 'block';
  document.getElementById('project-reader').style.display = 'none';
}
document.getElementById('close-project').onclick = closeProject;

// 5. Auto-fetch files from /notes folder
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

// 6. Interactive Caesar Cipher
function shiftText(str, shift) {
  return str.split('').map(function(ch) {
    var code = ch.charCodeAt(0);
    if (code >= 97 && code <= 122) {
      return String.fromCharCode((((code - 97 + shift) % 26) + 26) % 26 + 97);
    }
    if (code >= 65 && code <= 90) {
      return String.fromCharCode((((code - 65 + shift) % 26) + 26) % 26 + 65);
    }
    return ch;
  }).join('');
}

function runBrowserCipher() {
  var text = document.getElementById('cipher-input').value;
  var mode = document.getElementById('cipher-mode').value;
  var keyInput = parseInt(document.getElementById('cipher-key').value, 10);
  var key = isNaN(keyInput) ? 1 : keyInput;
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

document.getElementById('run-cipher-btn').addEventListener('click', runBrowserCipher);

loadAbout();
loadProjects();
loadNotes();
