
const semestersBox = document.getElementById("semesters");

let grades = [
    { letter: "A", point: 5 },
    { letter: "B", point: 4 },
    { letter: "C", point: 3 },
    { letter: "D", point: 2 },
    { letter: "E", point: 1 },
    { letter: "F", point: 0 }
];

let scale = 5;

let semesters = [
    createSemester(1)
];

function createSemester(number) {
    return {
        name: "Semester " + number,
        courses: [
            { name: "", units: "", grade: "" }
        ]
    };
}

// SAVE DATA

function saveData() {
    localStorage.setItem("studentCGPA", JSON.stringify({
        grades,
        scale,
        semesters
    }));
}

// LOAD DATA

function loadData() {
    const saved = localStorage.getItem("studentCGPA");

    if (saved) {
        const data = JSON.parse(saved);

        if (Array.isArray(data.grades) &&
            Array.isArray(data.semesters)) {

            grades = data.grades;
            semesters = data.semesters;
            scale = data.scale || 5;
        }
    }
}

// GET GRADE POINT

function getPoint(letter) {
    const grade = grades.find(g => g.letter === letter);

    return grade ? Number(grade.point) : null;
}

// CALCULATE SEMESTER GPA

function calculateGPA(semester) {
    let totalPoints = 0;
    let totalUnits = 0;

    semester.courses.forEach(course => {
        const point = getPoint(course.grade);
        const units = Number(course.units);

        if (point !== null && units > 0) {
            totalPoints += point * units;
            totalUnits += units;
        }
    });

    const gpa = totalUnits ? totalPoints / totalUnits : 0;

    return {
        gpa,
        totalPoints,
        totalUnits
    };
}

// CALCULATE CGPA

function calculateCGPA() {
    let totalPoints = 0;
    let totalUnits = 0;

    semesters.forEach(semester => {
        const result = calculateGPA(semester);

        totalPoints += result.totalPoints;
        totalUnits += result.totalUnits;
    });

    const cgpa = totalUnits ? totalPoints / totalUnits : 0;

    document.getElementById("cgpa").textContent = cgpa.toFixed(2);

    document.getElementById("totalUnits").textContent =
        "Total Units: " + totalUnits;

    document.getElementById("totalSemesters").textContent =
        "Semesters: " + semesters.length;

    const percentage = cgpa / scale;

    let degree = "Pass";

    if (totalUnits === 0) {
        degree = "No grades yet";
    } else if (percentage >= 0.9) {
        degree = "First Class";
    } else if (percentage >= 0.7) {
        degree = "Second Class Upper";
    } else if (percentage >= 0.48) {
        degree = "Second Class Lower";
    } else if (percentage >= 0.3) {
        degree = "Third Class";
    }

    document.getElementById("class").textContent = degree;

    saveData();
}

// DISPLAY GRADES

function gradeOptions(selected) {
    return `
        <option value="">Grade</option>
        ${grades.map(g => `
            <option value="${g.letter}"
                ${g.letter === selected ? "selected" : ""}>
                ${g.letter}
            </option>
        `).join("")}
    `;
}

// DISPLAY SEMESTERS

function displaySemesters() {
    semestersBox.innerHTML = "";

    semesters.forEach((semester, sIndex) => {

        const result = calculateGPA(semester);

        const section = document.createElement("section");
        section.className = "semester";

        section.innerHTML = `
            <div class="semester-header">

                <input
                    class="semester-name"
                    value="${semester.name}"
                    onchange="changeSemesterName(${sIndex}, this.value)"
                >

                <span class="semester-gpa">
                    GPA: ${result.gpa.toFixed(2)}
                </span>

                <button onclick="removeSemester(${sIndex})">
                    X
                </button>

            </div>

            <div class="course-row course-heading">
                <span>Course</span>
                <span>Units</span>
                <span>Grade</span>
                <span></span>
            </div>

            ${semester.courses.map((course, cIndex) => `
                <div class="course-row">

                    <input
                        placeholder="Course code"
                        value="${course.name}"
                        onchange="updateCourse(${sIndex}, ${cIndex}, 'name', this.value)"
                    >

                    <input
                        type="number"
                        min="0"
                        step="0.5"
                        placeholder="3"
                        value="${course.units}"
                        onchange="updateCourse(${sIndex}, ${cIndex}, 'units', this.value)"
                    >

                    <select
                        onchange="updateCourse(${sIndex}, ${cIndex}, 'grade', this.value)"
                    >
                        ${gradeOptions(course.grade)}
                    </select>

                    <button onclick="removeCourse(${sIndex}, ${cIndex})">
                        X
                    </button>

                </div>
            `).join("")}

            <div class="semester-footer">

                <button onclick="addCourse(${sIndex})">
                    + Add Course
                </button>

                <span>
                    ${result.totalUnits} Credit Units
                </span>

            </div>
        `;

        semestersBox.appendChild(section);
    });

    calculateCGPA();
}

// UPDATE SEMESTER NAME

function changeSemesterName(index, name) {
    semesters[index].name = name;
    saveData();
}

// UPDATE COURSE

function updateCourse(sIndex, cIndex, field, value) {
    semesters[sIndex].courses[cIndex][field] = value;
    displaySemesters();
}

// ADD COURSE

function addCourse(index) {
    semesters[index].courses.push({
        name: "",
        units: "",
        grade: ""
    });

    displaySemesters();
}

// REMOVE COURSE

function removeCourse(sIndex, cIndex) {
    semesters[sIndex].courses.splice(cIndex, 1);
    displaySemesters();
}

// ADD SEMESTER

document.getElementById("addSemester").onclick = function() {
    semesters.push(createSemester(semesters.length + 1));
    displaySemesters();
};

// REMOVE SEMESTER

function removeSemester(index) {
    if (confirm("Delete this semester?")) {
        semesters.splice(index, 1);
        displaySemesters();
    }
}

// CLEAR EVERYTHING

document.getElementById("clearAll").onclick = function() {
    if (confirm("Are you sure you want to clear everything?")) {
        semesters = [createSemester(1)];
        displaySemesters();
    }
};

// OPEN SETTINGS

const modal = document.getElementById("settingsModal");

document.getElementById("settingsBtn").onclick = function() {
    displayGrades();
    modal.style.display = "flex";
};

// DISPLAY GRADE SETTINGS

function displayGrades() {
    document.getElementById("scale").value = scale;

    document.getElementById("gradeList").innerHTML =
        grades.map((grade, index) => `
            <div class="grade-row">

                <input
                    value="${grade.letter}"
                    onchange="updateGrade(${index}, 'letter', this.value)"
                >

                <input
                    type="number"
                    min="0"
                    step="0.1"
                    value="${grade.point}"
                    onchange="updateGrade(${index}, 'point', this.value)"
                >

                <button onclick="removeGrade(${index})">X</button>

            </div>
        `).join("");
}

// UPDATE GRADE

function updateGrade(index, field, value) {
    grades[index][field] =
        field === "point" ? Number(value) : value.trim();

    displaySemesters();
    displayGrades();
}

// ADD GRADE

document.getElementById("addGrade").onclick = function() {
    grades.push({
        letter: "",
        point: 0
    });

    displayGrades();
};

// REMOVE GRADE

function removeGrade(index) {
    grades.splice(index, 1);
    displayGrades();
    displaySemesters();
}

// CHANGE SCALE

document.getElementById("scale").onchange = function() {
    scale = Number(this.value) || 5;
    calculateCGPA();
};

// 5.0 SCALE

document.getElementById("scale5").onclick = function() {
    scale = 5;

    grades = [
        { letter: "A", point: 5 },
        { letter: "B", point: 4 },
        { letter: "C", point: 3 },
        { letter: "D", point: 2 },
        { letter: "E", point: 1 },
        { letter: "F", point: 0 }
    ];

    displayGrades();
    displaySemesters();
};

// 4.0 SCALE

document.getElementById("scale4").onclick = function() {
    scale = 4;

    grades = [
        { letter: "A", point: 4 },
        { letter: "B", point: 3 },
        { letter: "C", point: 2 },
        { letter: "D", point: 1 },
        { letter: "F", point: 0 }
    ];

    displayGrades();
    displaySemesters();
};

// CLOSE SETTINGS

document.getElementById("saveSettings").onclick = function() {
    modal.style.display = "none";
    displaySemesters();
};

// CLOSE MODAL WHEN CLICKING OUTSIDE

modal.onclick = function(event) {
    if (event.target === modal) {
        modal.style.display = "none";
    }
};

// DARK MODE

document.getElementById("themeBtn").onclick = function() {
    document.body.classList.toggle("dark");

    this.textContent = document.body.classList.contains("dark")
        ? "Light Mode"
        : "Dark Mode";
};

// START APPLICATION

loadData();
displaySemesters();
