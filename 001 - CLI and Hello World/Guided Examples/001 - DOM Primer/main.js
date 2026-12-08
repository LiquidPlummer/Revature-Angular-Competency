// The application's data. Everything on screen is built from these values.
const courses = [
  { id: 101, title: 'Angular Foundations', instructor: 'Dana Ortiz', seatsLeft: 4 },
  { id: 102, title: 'TypeScript Essentials', instructor: 'Sam Lee', seatsLeft: 3 },
  { id: 103, title: 'RxJS in Practice', instructor: 'Priya Nair', seatsLeft: 0 },
];
const enrolled = [];

// Elements we'll update. index.html already contains them, empty.
const courseList = document.querySelector('#course-list');
const enrolledCount = document.querySelector('#enrolled-count');
const noCourses = document.querySelector('#no-courses');
const myCourseList = document.querySelector('#my-course-list');

// Build one list item per course and attach it to the catalog list.
function renderCatalog() {
  for (const course of courses) {
    const item = document.createElement('li');

    const title = document.createElement('strong');
    title.textContent = course.title;
    item.appendChild(title);

    const details = document.createElement('span');
    details.textContent = ` with ${course.instructor}, ${course.seatsLeft} seats left`;
    item.appendChild(details);

    const button = document.createElement('button');
    button.textContent = 'Enroll';
    button.disabled = course.seatsLeft === 0;
    button.addEventListener('click', () => enroll(course, item, details, button));
    item.appendChild(button);

    courseList.appendChild(item);
  }
}

// Change the data, then update every element that displays it.
function enroll(course, item, details, button) {
  course.seatsLeft = course.seatsLeft - 1;
  enrolled.push(course);

  details.textContent = ` with ${course.instructor}, ${course.seatsLeft} seats left`;
  button.disabled = true;
  item.classList.add('enrolled');

  enrolledCount.textContent = enrolled.length;
  noCourses.classList.add('hidden');

  const myItem = document.createElement('li');
  myItem.textContent = course.title;
  myCourseList.appendChild(myItem);
}

// Show the section whose id matches the URL hash, and hide the rest.
function showView() {
  const current = location.hash.slice(1) || 'catalog';
  for (const view of document.querySelectorAll('.view')) {
    view.classList.toggle('hidden', view.id !== current);
  }
}

renderCatalog();
window.addEventListener('hashchange', showView);
showView();
