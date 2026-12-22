
// Load saved student data
let students = JSON.parse(localStorage.getItem("students")) || [];

// Save data
function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
}

// Prevent HTML injection in displayed text
function safeText(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Calculate Grade and GPA
function calculateResult(marks) {
    const total = marks.reduce((sum, mark) => sum + mark, 0);
    const average = total / marks.length;

    let gpa;

    if (marks.some(mark => mark < 33)) {
        gpa = 0;
    } else if (average >= 80) {
        gpa = 5.00;
    } else if (average >= 70) {
        gpa = 4.00;
    } else if (average >= 60) {
        gpa = 3.50;
    } else if (average >= 50) {
        gpa = 3.00;
    } else if (average >= 40) {
        gpa = 2.00;
    } else {
        gpa = 1.00;
    }

    let grade;

    if (gpa === 5) grade = "A+";
    else if (gpa === 4) grade = "A";
    else if (gpa === 3.5) grade = "A-";
    else if (gpa === 3) grade = "B";
    else if (gpa === 2) grade = "C";
    else if (gpa === 1) grade = "D";
    else grade = "F";

    return {
        total: total,
        gpa: gpa,
        grade: grade,
        status: gpa > 0 ? "Pass" : "Fail"
    };
}

// Add Student
document.getElementById("studentForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const roll = document.getElementById("roll").value.trim();
    const department = document.getElementById("department").value.trim();
    const semester = document.getElementById("semester").value.trim();

    if (!name || !roll || !department || !semester) {
        alert("Please fill all fields.");
        return;
    }

    if (students.some(student => student.roll.toLowerCase() === roll.toLowerCase())) {
        alert("This roll number already exists!");
        return;
    }

    students.push({
        name: name,
        roll: roll,
        department: department,
        semester: semester,
        marks: null
    });

    saveData();
    this.reset();
    displayData();

    alert("Student Added Successfully!");
});

// Display Student List
function displayStudents() {
    const table = document.getElementById("studentTable");
    const search = document.getElementById("searchStudent").value.toLowerCase();

    table.innerHTML = "";

    const filtered = students.filter(student =>
        student.name.toLowerCase().includes(search) ||
        student.roll.toLowerCase().includes(search)
    );

    filtered.forEach(student => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${safeText(student.roll)}</td>
            <td>${safeText(student.name)}</td>
            <td>${safeText(student.department)}</td>
            <td>${safeText(student.semester)}</td>
            <td>
                <button class="delete-btn"
                    data-roll="${safeText(student.roll)}">
                    Delete
                </button>
            </td>
        `;

        table.appendChild(row);
    });
}

// Delete Student
document.getElementById("studentTable").addEventListener("click", function(e) {
    const button = e.target.closest(".delete-btn");
    if (!button) return;

    const roll = button.dataset.roll;

    if (confirm("Are you sure you want to delete this student?")) {
        students = students.filter(student => student.roll !== roll);

        saveData();
        displayData();
    }
});

// Search Student
document.getElementById("searchStudent").addEventListener("input", displayStudents);

// Update Student Dropdown
function updateDropdown() {
    const select = document.getElementById("resultStudent");
    const previousValue = select.value;

    select.innerHTML = '<option value="">Select Student</option>';

    students.forEach(student => {
        const option = document.createElement("option");

        option.value = student.roll;
        option.textContent = student.roll + " - " + student.name;

        select.appendChild(option);
    });

    if (students.some(student => student.roll === previousValue)) {
        select.value = previousValue;
    }
}

// Add Result
document.getElementById("resultForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const roll = document.getElementById("resultStudent").value;

    const marks = [
        Number(document.getElementById("subject1").value),
        Number(document.getElementById("subject2").value),
        Number(document.getElementById("subject3").value),
        Number(document.getElementById("subject4").value),
        Number(document.getElementById("subject5").value)
    ];

    const student = students.find(item => item.roll === roll);

    if (!student) {
        alert("Please select a student.");
        return;
    }

    if (marks.some(mark => !Number.isInteger(mark) || mark < 0 || mark > 100)) {
        alert("Marks must be between 0 and 100.");
        return;
    }

    student.marks = marks;

    saveData();
    this.reset();
    displayData();

    alert("Result Saved Successfully!");
});

// Display Results
function displayResults() {
    const table = document.getElementById("resultTable");

    table.innerHTML = "";

    students.filter(student => student.marks !== null).forEach(student => {
        const result = calculateResult(student.marks);

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${safeText(student.roll)}</td>
            <td>${safeText(student.name)}</td>
            <td>${result.total} / 500</td>
            <td>${result.gpa.toFixed(2)}</td>
            <td>${result.grade}</td>
            <td class="${result.status === "Pass" ? "pass" : "fail"}">
                ${result.status}
            </td>
        `;

        table.appendChild(row);
    });
}

// Update Dashboard
function updateDashboard() {
    const total = students.length;

    const results = students
        .filter(student => student.marks !== null)
        .map(student => calculateResult(student.marks));

    const passed = results.filter(result => result.status === "Pass").length;
    const failed = results.filter(result => result.status === "Fail").length;

    const average = results.length
        ? results.reduce((sum, result) => sum + result.gpa, 0) / results.length
        : 0;

    document.getElementById("totalStudents").textContent = total;
    document.getElementById("passedStudents").textContent = passed;
    document.getElementById("failedStudents").textContent = failed;
    document.getElementById("averageGPA").textContent = average.toFixed(2);
}

// Refresh All Sections
function displayData() {
    displayStudents();
    displayResults();
    updateDropdown();
    updateDashboard();
}

// Initial Display
displayData();
