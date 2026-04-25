document.addEventListener("DOMContentLoaded", loadTasks);

function getSelectedPriority() {
    const radioButtons = document.querySelectorAll('input[name="priority"]');
    for (const radio of radioButtons) {
        if (radio.checked) {
            return radio.value;
        }
    }
    return "Low";
}

function validateDeadline(deadline) {
    if (!deadline || deadline.trim() === "") {
        return { valid: true, formatted: "" };
    }
    
    try {
        const dateObj = new Date(deadline);
        if (isNaN(dateObj.getTime())) {
            return { valid: false, error: "Invalid date format. Please use YYYY-MM-DD HH:MM format." };
        }
        return { valid: true, formatted: deadline };
    } catch (e) {
        return { valid: false, error: "Invalid date format. Please use YYYY-MM-DD HH:MM format." };
    }
}

function formatDateForDisplay(deadline) {
    if (!deadline || deadline.trim() === "") {
        return "N/A";
    }
    
    try {
        const dateObj = new Date(deadline);
        if (isNaN(dateObj.getTime())) {
            return deadline;
        }
        return dateObj.toLocaleString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (e) {
        return deadline;
    }
}

function addTask() {
    const taskName = document.getElementById("taskName").value;
    const taskPriority = getSelectedPriority();
    const taskNotes = document.getElementById("taskNotes").value;
    const taskDeadline = document.getElementById("taskDeadline").value;
    
    const deadlineValidation = validateDeadline(taskDeadline);
    if (!deadlineValidation.valid) {
        alert(deadlineValidation.error);
        return;
    }
    
    if (taskName.trim() === "") {
        alert("Task Name cannot be empty!");
        return;
    }
    
    const task = {
        id: Date.now(),
        name: taskName,
        priority: taskPriority,
        notes: taskNotes,
        deadline: deadlineValidation.formatted,
        created: new Date().toISOString(),
        completed: false
    };
    
    saveTask(task);
    refreshTasks();
    clearForm();
}

function saveTask(task) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks.push(task);
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function sortTasks(tasks) {
    const priorityOrder = { "High": 3, "Medium": 2, "Low": 1 };
    
    return tasks.sort((a, b) => {
        if (a.completed !== b.completed) {
            return a.completed ? 1 : -1;
        }
        
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        }
        
        return new Date(a.created) - new Date(b.created);
    });
}

function loadTasks() {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks = sortTasks(tasks);
    tasks.forEach(displayTask);
}

function displayTask(task) {
    const taskList = document.getElementById("taskList");
    const taskItem = document.createElement("li");
    taskItem.classList.add("task-item");
    taskItem.setAttribute("data-id", task.id);
    
    if (task.completed) {
        taskItem.classList.add("completed");
    }
    
    const priorityClass = task.priority.toLowerCase();
    
    taskItem.innerHTML = `
        <div class="task-content">
            <div class="task-header">
                <strong class="task-name ${task.completed ? 'strikethrough' : ''}">${escapeHtml(task.name)}</strong>
                <span class="priority-badge ${priorityClass}">${task.priority}</span>
            </div>
            <div class="task-details">
                <small><strong>Created:</strong> ${formatDateForDisplay(task.created)}</small><br>
                <small><strong>Deadline:</strong> ${formatDateForDisplay(task.deadline)}</small><br>
                ${task.notes ? `<small><strong>Notes:</strong> ${escapeHtml(task.notes)}</small>` : ''}
            </div>
        </div>
        <div class="task-actions">
            <button class="complete-btn" onclick="toggleComplete(${task.id})">✔ Done</button>
            <button class="edit-btn" onclick="startEditTask(${task.id})">✏ Edit</button>
            <button class="delete-btn" onclick="deleteTask(${task.id})">❌ Delete</button>
        </div>
    `;
    
    taskList.appendChild(taskItem);
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function toggleComplete(id) {
    let tasks = JSON.parse(localStorage.getItem("tasks"));
    tasks = tasks.map(task => {
        if (task.id === id) {
            task.completed = !task.completed;
        }
        return task;
    });
    localStorage.setItem("tasks", JSON.stringify(tasks));
    refreshTasks();
}

function startEditTask(id) {
    let tasks = JSON.parse(localStorage.getItem("tasks"));
    const task = tasks.find(task => task.id === id);
    
    if (!task) return;
    
    const taskItem = document.querySelector(`li[data-id="${id}"]`);
    if (!taskItem) return;
    
    const priorityChecked = {
        "Low": "checked",
        "Medium": "",
        "High": ""
    };
    priorityChecked[task.priority] = "checked";
    
    taskItem.innerHTML = `
        <div class="task-edit-form">
            <label>Task Name</label>
            <input type="text" id="editName_${id}" value="${escapeHtml(task.name)}" required>
            
            <label>Priority</label>
            <div class="priority-group">
                <label class="radio-label">
                    <input type="radio" name="editPriority_${id}" value="Low" ${priorityChecked["Low"]}>
                    <span class="radio-text low">Low</span>
                </label>
                <label class="radio-label">
                    <input type="radio" name="editPriority_${id}" value="Medium" ${priorityChecked["Medium"]}>
                    <span class="radio-text medium">Medium</span>
                </label>
                <label class="radio-label">
                    <input type="radio" name="editPriority_${id}" value="High" ${priorityChecked["High"]}>
                    <span class="radio-text high">High</span>
                </label>
            </div>
            
            <label>Task Notes</label>
            <textarea id="editNotes_${id}" rows="3">${escapeHtml(task.notes)}</textarea>
            
            <label>Deadline (YYYY-MM-DD HH:MM)</label>
            <input type="datetime-local" id="editDeadline_${id}" value="${task.deadline || ''}">
            
            <div class="task-edit-actions">
                <button class="save-btn" onclick="saveEditTask(${id})">Save</button>
                <button class="cancel-btn" onclick="cancelEditTask(${id})">Cancel</button>
            </div>
        </div>
    `;
}

function getSelectedEditPriority(id) {
    const radioButtons = document.querySelectorAll(`input[name="editPriority_${id}"]`);
    for (const radio of radioButtons) {
        if (radio.checked) {
            return radio.value;
        }
    }
    return "Low";
}

function saveEditTask(id) {
    const taskName = document.getElementById(`editName_${id}`).value;
    const taskPriority = getSelectedEditPriority(id);
    const taskNotes = document.getElementById(`editNotes_${id}`).value;
    const taskDeadline = document.getElementById(`editDeadline_${id}`).value;
    
    const deadlineValidation = validateDeadline(taskDeadline);
    if (!deadlineValidation.valid) {
        alert(deadlineValidation.error);
        return;
    }
    
    if (taskName.trim() === "") {
        alert("Task Name cannot be empty!");
        return;
    }
    
    let tasks = JSON.parse(localStorage.getItem("tasks"));
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                name: taskName,
                priority: taskPriority,
                notes: taskNotes,
                deadline: deadlineValidation.formatted
            };
        }
        return task;
    });
    
    localStorage.setItem("tasks", JSON.stringify(tasks));
    refreshTasks();
}

function cancelEditTask(id) {
    refreshTasks();
}

function deleteTask(id) {
    let tasks = JSON.parse(localStorage.getItem("tasks"));
    tasks = tasks.filter(task => task.id !== id);
    localStorage.setItem("tasks", JSON.stringify(tasks));
    refreshTasks();
}

function refreshTasks() {
    document.getElementById("taskList").innerHTML = "";
    loadTasks();
}

function clearForm() {
    document.getElementById("taskName").value = "";
    document.getElementById("taskNotes").value = "";
    document.getElementById("taskDeadline").value = "";
    
    const radioButtons = document.querySelectorAll('input[name="priority"]');
    for (const radio of radioButtons) {
        radio.checked = radio.value === "Low";
    }
}
