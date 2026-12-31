
const STORAGE_KEY = "fittrack_records";

let activities = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "[]"
);

const today = new Date().toLocaleDateString("en-CA");

document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

function saveData() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(activities)
    );
}

function updateGoal(id, value, target) {
    document.getElementById(id + "GoalText").textContent =
        value.toLocaleString() + " / " + target.toLocaleString() +
        (id === "time" ? " min" : "");

    document.getElementById(id + "Progress").style.width =
        Math.min(value / target * 100, 100) + "%";
}

function updateDashboard() {

    const daily = activities.filter(a => a.date === today);

    const steps = daily.reduce((sum, a) => sum + a.steps, 0);
    const calories = daily.reduce((sum, a) => sum + a.calories, 0);
    const duration = daily.reduce((sum, a) => sum + a.duration, 0);

    document.getElementById("steps").textContent =
        steps.toLocaleString();

    document.getElementById("calories").textContent = calories;

    document.getElementById("duration").textContent =
        duration + " min";

    document.getElementById("workouts").textContent =
        daily.length;

    updateGoal("step", steps, 10000);
    updateGoal("cal", calories, 500);
    updateGoal("time", duration, 60);

    displayActivities();
    displayWeeklyChart();
}

document.getElementById("activityForm")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const type = document.getElementById("exercise").value;
    const steps = Number(document.getElementById("stepsInput").value);
    const calories = Number(document.getElementById("caloriesInput").value);
    const duration = Number(document.getElementById("durationInput").value);

    if (!type || steps < 0 || calories < 0 || duration <= 0) {
        alert("Please enter valid activity details.");
        return;
    }

    activities.push({
        id: Date.now(),
        type: type,
        steps: steps,
        calories: calories,
        duration: duration,
        date: today
    });

    saveData();
    updateDashboard();

    this.reset();

    alert("Activity added successfully.");
});

function displayActivities() {

    const list = document.getElementById("activityList");
    list.innerHTML = "";

    const recent = [...activities].reverse().slice(0, 10);

    if (recent.length === 0) {
        list.innerHTML =
            '<p class="empty">No activities recorded yet.</p>';
        return;
    }

    recent.forEach(activity => {

        const item = document.createElement("div");
        item.className = "activity-item";

        const info = document.createElement("div");

        const name = document.createElement("strong");
        name.textContent = activity.type;

        const details = document.createElement("small");
        details.textContent =
            activity.date + " | " +
            activity.steps + " steps | " +
            activity.calories + " kcal | " +
            activity.duration + " min";

        info.appendChild(name);
        info.appendChild(details);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {

            if (confirm("Do you want to delete this activity?")) {

                activities = activities.filter(
                    a => a.id !== activity.id
                );

                saveData();
                updateDashboard();
            }
        });

        item.appendChild(info);
        item.appendChild(deleteButton);
        list.appendChild(item);
    });
}

function displayWeeklyChart() {

    const chart = document.getElementById("weeklyChart");
    chart.innerHTML = "";

    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const now = new Date();

    const week = [];

    for (let i = 6; i >= 0; i--) {

        const date = new Date(now);
        date.setDate(now.getDate() - i);

        const dateKey = date.toLocaleDateString("en-CA");

        const total = activities
            .filter(a => a.date === dateKey)
            .reduce((sum, a) => sum + a.steps, 0);

        week.push({
            day: days[date.getDay()],
            steps: total
        });
    }

    week.forEach(item => {

        const column = document.createElement("div");
        column.className = "bar-column";

        const bar = document.createElement("div");
        bar.className = "bar";

        bar.style.height =
            Math.max((item.steps / 10000) * 130, 3) + "px";

        bar.title = item.steps + " steps";

        const label = document.createElement("span");
        label.textContent = item.day;

        column.appendChild(bar);
        column.appendChild(label);

        chart.appendChild(column);
    });
}

updateDashboard();
