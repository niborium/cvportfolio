import * as renderInfo from './renderInfo.js';

//Sektions divar
const ommigstartDiv = document.getElementById('Ommigstart');
const arblfstartDiv = document.getElementById('Arblfstart');
const utbstartDiv = document.getElementById('Utbstart');
const coustartDiv = document.getElementById('Coustart');
const portstartDiv = document.getElementById('Portstart');
const akastartDiv = document.getElementById('Akastart');

//Knappar
const ommigBtn = document.getElementById('ommigBtn');
const arblfBtn = document.getElementById('arblfBtn');
const utbBtn = document.getElementById('utbBtn');
const couBtn = document.getElementById('couBtn');
const portBtn = document.getElementById('portBtn');
const akaBtn = document.getElementById('akaBtn');

//Läsa in Info-sektionen onload
window.onload = function () {
  renderInfo.Intro();
};

//Toggla sektionerna på startsidan
var coll = document.getElementsByClassName('minimera');
var i;

for (i = 0; i < coll.length; i++) {
  coll[i].addEventListener('click', function () {
    this.classList.toggle('active');
    var content = this.nextElementSibling;
    if (content.style.display === 'block') {
      content.style.display = 'none';
    } else {
      content.style.display = 'block';
    }
  });
}

//Click event för sektionerna (knapparna) + fixa scrollTop.
ommigBtn.addEventListener('click', () => {
  renderInfo.Ommig();
  calcmyAge();
  scrolltopFix(ommigstartDiv);
});
arblfBtn.addEventListener('click', () => {
  renderInfo.Arbetslivserfarenhet();
  scrolltopFix(arblfstartDiv);
});
utbBtn.addEventListener('click', () => {
  renderInfo.Utbildning();
  scrolltopFix(utbstartDiv);
});
couBtn.addEventListener('click', () => {
  renderInfo.Cou();
  scrolltopFix(coustartDiv);
});
portBtn.addEventListener('click', () => {
  renderInfo.Pok();
  getgithubRepos();
  scrolltopFix(portstartDiv);
});
akaBtn.addEventListener('click', () => {
  renderInfo.Aka();
  scrolltopFix(akastartDiv);
});

//Scroll top-fix function
function scrolltopFix(div) {
  var topPos = div.offsetTop;
  div.scrollTop = topPos;
}

//Skriv ut ålder till "Om mig" per automatik.
function calcmyAge() {
  const getAge = (birthDate) =>
    Math.floor((new Date() - new Date(birthDate).getTime()) / 3.15576e10);
  const myAge = getAge('1990-08-19');
  const ageElement = document.getElementById('age');
  ageElement.innerHTML = myAge + ' år';
}

//Exportera hela CV:t som PDF (renderar alla sektioner och öppnar utskriftsdialogen)
const exportBtn = document.getElementById('exportBtn');
const sections = [
  [ommigBtn, ommigstartDiv],
  [portBtn, portstartDiv],
  [arblfBtn, arblfstartDiv],
  [utbBtn, utbstartDiv],
  [couBtn, coustartDiv],
  [akaBtn, akastartDiv],
];

exportBtn.addEventListener('click', async () => {
  exportBtn.disabled = true;
  const prevText = exportBtn.textContent;
  exportBtn.textContent = 'Förbereder PDF...';

  //Spara nuvarande läge så att sidan kan återställas efter utskrift
  const prevState = sections.map(([btn, div]) => ({
    btn,
    div,
    active: btn.classList.contains('active'),
    display: div.style.display,
  }));

  renderInfo.Ommig();
  calcmyAge();
  renderInfo.Arbetslivserfarenhet();
  renderInfo.Utbildning();
  renderInfo.Cou();
  renderInfo.Pok();
  renderInfo.Aka();
  await getgithubRepos();

  sections.forEach(([btn, div]) => {
    btn.classList.add('active');
    div.style.display = 'block';
  });

  await waitForImages();

  const prevTitle = document.title;
  document.title = 'Robin Karlsson - CV';

  const restore = () => {
    document.title = prevTitle;
    prevState.forEach(({ btn, div, active, display }) => {
      btn.classList.toggle('active', active);
      div.style.display = display;
    });
    exportBtn.disabled = false;
    exportBtn.textContent = prevText;
    window.removeEventListener('afterprint', restore);
  };
  window.addEventListener('afterprint', restore);

  window.print();
});

//Vänta tills alla bilder har laddats så att de kommer med i PDF:en
function waitForImages() {
  const pending = Array.from(document.images)
    .filter((img) => !img.complete)
    .map(
      (img) =>
        new Promise((resolve) => {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
        })
    );
  return Promise.all(pending);
}

//Läsa in repos via Github API
function getgithubRepos() {
  return fetch('https://api.github.com/users/niborium/repos')
    .then(function (response) {
      if (response.status !== 200) {
        console.log(
          'Det verkar vara ett problem. Statuskod: ' + response.status
        );
        return;
      }
      return response.json().then(function (data) {
        var githubrepos = document.getElementById('githubrepos');
        for (i = 0; i < data.length; i++) {
          githubrepos.insertAdjacentHTML(
            'beforeend',
            "<a href='" +
              data[i].html_url +
              "' target='_blank' style='text-decoration:none;''><div class='githubrepo'><b>" +
              data[i].name +
              '</b><br> {Beskrivning: ' +
              data[i].description +
              '}' +
              '</div></a><br><br>'
          );
        }
      });
    })
    .catch(function (err) {
      console.log('Fetch Error :-S', err);
    });
}
