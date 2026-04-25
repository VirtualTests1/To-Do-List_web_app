document.addEventListener("DOMContentLoaded", function() {
    loadTasks();
    setupDateTimeInputs();
    setupCalendarPicker();
});

function setupDateTimeInputs() {
    setupAutoTab('taskDeadlineYear', 'taskDeadlineMonth', 4);
    setupAutoTab('taskDeadlineMonth', 'taskDeadlineDay', 2);
    setupAutoTab('taskDeadlineDay', 'taskDeadlineHour', 2);
    setupAutoTab('taskDeadlineHour', 'taskDeadlineMinute', 2);
    
    enforceNumericInput('taskDeadlineYear');
    enforceNumericInput('taskDeadlineMonth');
    enforceNumericInput('taskDeadlineDay');
    enforceNumericInput('taskDeadlineHour');
    enforceNumericInput('taskDeadlineMinute');
}

function setupCalendarPicker() {
    const calendarBtn = document.getElementById('taskDeadlineCalendarBtn');
    const datePicker = document.getElementById('taskDeadlinePicker');
    
    if (calendarBtn && datePicker) {
        calendarBtn.addEventListener('click', function() {
            syncInputsToPicker('taskDeadline');
            datePicker.showPicker ? datePicker.showPicker() : datePicker.click();
        });
        
        datePicker.addEventListener('change', function() {
            if (this.value) {
                syncPickerToInputs(this.value, 'taskDeadline');
            }
        });
    }
}

function syncInputsToPicker(prefix) {
    const year = document.getElementById(prefix + 'Year')?.value || '';
    const month = document.getElementById(prefix + 'Month')?.value || '';
    const day = document.getElementById(prefix + 'Day')?.value || '';
    const hour = document.getElementById(prefix + 'Hour')?.value || '';
    const minute = document.getElementById(prefix + 'Minute')?.value || '';
    
    const picker = document.getElementById(prefix + 'Picker');
    if (!picker) return;
    
    if (year && month && day && hour && minute) {
        picker.value = `${year}-${month}-${day}T${hour}:${minute}`;
    } else {
        const now = new Date();
        const defaultYear = now.getFullYear();
        const defaultMonth = String(now.getMonth() + 1).padStart(2, '0');
        const defaultDay = String(now.getDate()).padStart(2, '0');
        const defaultHour = String(now.getHours()).padStart(2, '0');
        const defaultMinute = String(now.getMinutes()).padStart(2, '0');
        
        picker.value = `${defaultYear}-${defaultMonth}-${defaultDay}T${defaultHour}:${defaultMinute}`;
    }
}

function syncPickerToInputs(pickerValue, prefix) {
    const match = pickerValue.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    if (match) {
        setInputValue(prefix + 'Year', match[1]);
        setInputValue(prefix + 'Month', match[2]);
        setInputValue(prefix + 'Day', match[3]);
        setInputValue(prefix + 'Hour', match[4]);
        setInputValue(prefix + 'Minute', match[5]);
    }
}

function setupAutoTab(currentId, nextId, maxLength) {
    const currentInput = document.getElementById(currentId);
    const nextInput = document.getElementById(nextId);
    
    if (!currentInput) return;
    
    currentInput.addEventListener('input', function(e) {
        const value = this.value.replace(/[^0-9]/g, '');
        this.value = value;
        
        if (value.length >= maxLength && nextInput) {
            nextInput.focus();
        }
    });
    
    currentInput.addEventListener('keydown', function(e) {
        if (e.key === 'Backspace' && this.value === '' && nextInput) {
            const prevInput = getPreviousInput(currentId);
            if (prevInput) {
                prevInput.focus();
                if (prevInput.value.length > 0) {
                    prevInput.setSelectionRange(prevInput.value.length, prevInput.value.length);
                }
            }
        }
    });
}

function getPreviousInput(currentId) {
    const order = [
        'taskDeadlineMinute',
        'taskDeadlineHour',
        'taskDeadlineDay',
        'taskDeadlineMonth',
        'taskDeadlineYear'
    ];
    const index = order.indexOf(currentId);
    if (index > 0 && index < order.length) {
        return document.getElementById(order[index - 1]);
    }
    return null;
}

function enforceNumericInput(inputId) {
    const input = document.getElementById(inputId);
    if (!input) return;
    
    input.addEventListener('keydown', function(e) {
        if (e.key === 'Tab' || e.key === 'Backspace' || e.key === 'Delete' || 
            e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            return;
        }
        
        if (!/^[0-9]$/.test(e.key)) {
            e.preventDefault();
        }
    });
    
    input.addEventListener('paste', function(e) {
        e.preventDefault();
        const pastedText = (e.clipboardData || window.clipboardData).getData('text');
        const numericText = pastedText.replace(/[^0-9]/g, '');
        document.execCommand('insertText', false, numericText);
    });
}

function getDeadlineFromInputs() {
    const year = document.getElementById('taskDeadlineYear')?.value || '';
    const month = document.getElementById('taskDeadlineMonth')?.value || '';
    const day = document.getElementById('taskDeadlineDay')?.value || '';
    const hour = document.getElementById('taskDeadlineHour')?.value || '';
    const minute = document.getElementById('taskDeadlineMinute')?.value || '';
    
    if (!year && !month && !day && !hour && !minute) {
        return { valid: true, formatted: '', hasAnyValue: false };
    }
    
    if (!year || year.length !== 4) {
        return { valid: false, error: "Year must be 4 digits (e.g., 2026)", hasAnyValue: true };
    }
    
    if (!month || month.length !== 2) {
        return { valid: false, error: "Month must be 2 digits (e.g., 04)", hasAnyValue: true };
    }
    
    const monthNum = parseInt(month, 10);
    if (monthNum < 1 || monthNum > 12) {
        return { valid: false, error: "Month must be between 01 and 12", hasAnyValue: true };
    }
    
    if (!day || day.length !== 2) {
        return { valid: false, error: "Day must be 2 digits (e.g., 25)", hasAnyValue: true };
    }
    
    const dayNum = parseInt(day, 10);
    if (dayNum < 1 || dayNum > 31) {
        return { valid: false, error: "Day must be between 01 and 31", hasAnyValue: true };
    }
    
    if (!hour || hour.length !== 2) {
        return { valid: false, error: "Hour must be 2 digits (e.g., 14)", hasAnyValue: true };
    }
    
    const hourNum = parseInt(hour, 10);
    if (hourNum < 0 || hourNum > 23) {
        return { valid: false, error: "Hour must be between 00 and 23", hasAnyValue: true };
    }
    
    if (!minute || minute.length !== 2) {
        return { valid: false, error: "Minute must be 2 digits (e.g., 30)", hasAnyValue: true };
    }
    
    const minuteNum = parseInt(minute, 10);
    if (minuteNum < 0 || minuteNum > 59) {
        return { valid: false, error: "Minute must be between 00 and 59", hasAnyValue: true };
    }
    
    const formatted = `${year}-${month}-${day}T${hour}:${minute}`;
    
    const dateObj = new Date(formatted);
    if (isNaN(dateObj.getTime())) {
        return { valid: false, error: "Invalid date. Please check month and day values.", hasAnyValue: true };
    }
    
    return { valid: true, formatted: formatted, hasAnyValue: true };
}

function populateDateTimeInputs(deadline, prefix = '') {
    if (!deadline || deadline.trim() === '') {
        clearDateTimeInputs(prefix);
        return;
    }
    
    try {
        const match = deadline.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
        if (match) {
            setInputValue(prefix + 'Year', match[1]);
            setInputValue(prefix + 'Month', match[2]);
            setInputValue(prefix + 'Day', match[3]);
            setInputValue(prefix + 'Hour', match[4]);
            setInputValue(prefix + 'Minute', match[5]);
        } else {
            const dateObj = new Date(deadline);
            if (!isNaN(dateObj.getTime())) {
                setInputValue(prefix + 'Year', dateObj.getFullYear().toString());
                setInputValue(prefix + 'Month', String(dateObj.getMonth() + 1).padStart(2, '0'));
                setInputValue(prefix + 'Day', String(dateObj.getDate()).padStart(2, '0'));
                setInputValue(prefix + 'Hour', String(dateObj.getHours()).padStart(2, '0'));
                setInputValue(prefix + 'Minute', String(dateObj.getMinutes()).padStart(2, '0'));
            }
        }
    } catch (e) {
        clearDateTimeInputs(prefix);
    }
}

function setInputValue(id, value) {
    const input = document.getElementById(id);
    if (input) {
        input.value = value;
    }
}

function clearDateTimeInputs(prefix = '') {
    setInputValue(prefix + 'Year', '');
    setInputValue(prefix + 'Month', '');
    setInputValue(prefix + 'Day', '');
    setInputValue(prefix + 'Hour', '');
    setInputValue(prefix + 'Minute', '');
}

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
    
    const deadlineResult = getDeadlineFromInputs();
    
    if (deadlineResult.hasAnyValue && !deadlineResult.valid) {
        alert(deadlineResult.error);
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
        deadline: deadlineResult.formatted,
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
    
    let year = '', month = '', day = '', hour = '', minute = '';
    
    if (task.deadline && task.deadline.trim() !== '') {
        const match = task.deadline.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
        if (match) {
            year = match[1];
            month = match[2];
            day = match[3];
            hour = match[4];
            minute = match[5];
        }
    }
    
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
            <div class="datetime-inputs">
                <input type="text" id="editDeadlineYear_${id}" placeholder="YYYY" maxlength="4" class="dt-year" title="Year (4 digits)" value="${year}">
                <span class="dt-separator">-</span>
                <input type="text" id="editDeadlineMonth_${id}" placeholder="MM" maxlength="2" class="dt-month" title="Month (01-12)" value="${month}">
                <span class="dt-separator">-</span>
                <input type="text" id="editDeadlineDay_${id}" placeholder="DD" maxlength="2" class="dt-day" title="Day (01-31)" value="${day}">
                <span class="dt-separator dt-space">&nbsp;</span>
                <input type="text" id="editDeadlineHour_${id}" placeholder="HH" maxlength="2" class="dt-hour" title="Hour (00-23)" value="${hour}">
                <span class="dt-separator">:</span>
                <input type="text" id="editDeadlineMinute_${id}" placeholder="MM" maxlength="2" class="dt-minute" title="Minute (00-59)" value="${minute}">
                <button type="button" class="calendar-btn" id="editDeadlineCalendarBtn_${id}" title="Open Calendar">📅</button>
                <input type="datetime-local" id="editDeadlinePicker_${id}" class="datetime-picker-hidden">
            </div>
            
            <div class="task-edit-actions">
                <button class="save-btn" onclick="saveEditTask(${id})">Save</button>
                <button class="cancel-btn" onclick="cancelEditTask(${id})">Cancel</button>
            </div>
        </div>
    `;
    
    setupEditDateTimeInputs(id);
}

function setupEditDateTimeInputs(id) {
    const prefix = `editDeadline`;
    const suffix = `_${id}`;
    const basePrefix = prefix + suffix;
    
    setupAutoTabForEdit(prefix + 'Year' + suffix, prefix + 'Month' + suffix, 4);
    setupAutoTabForEdit(prefix + 'Month' + suffix, prefix + 'Day' + suffix, 2);
    setupAutoTabForEdit(prefix + 'Day' + suffix, prefix + 'Hour' + suffix, 2);
    setupAutoTabForEdit(prefix + 'Hour' + suffix, prefix + 'Minute' + suffix, 2);
    
    enforceNumericInput(prefix + 'Year' + suffix);
    enforceNumericInput(prefix + 'Month' + suffix);
    enforceNumericInput(prefix + 'Day' + suffix);
    enforceNumericInput(prefix + 'Hour' + suffix);
    enforceNumericInput(prefix + 'Minute' + suffix);
    
    const calendarBtn = document.getElementById(prefix + 'CalendarBtn' + suffix);
    const datePicker = document.getElementById(prefix + 'Picker' + suffix);
    
    if (calendarBtn && datePicker) {
        calendarBtn.addEventListener('click', function() {
            syncInputsToPicker(basePrefix);
            datePicker.showPicker ? datePicker.showPicker() : datePicker.click();
        });
        
        datePicker.addEventListener('change', function() {
            if (this.value) {
                syncPickerToInputs(this.value, basePrefix);
            }
        });
    }
}

function setupAutoTabForEdit(currentId, nextId, maxLength) {
    const currentInput = document.getElementById(currentId);
    const nextInput = document.getElementById(nextId);
    
    if (!currentInput) return;
    
    currentInput.addEventListener('input', function(e) {
        const value = this.value.replace(/[^0-9]/g, '');
        this.value = value;
        
        if (value.length >= maxLength && nextInput) {
            nextInput.focus();
        }
    });
}

function getEditDeadlineFromInputs(id) {
    const year = document.getElementById(`editDeadlineYear_${id}`)?.value || '';
    const month = document.getElementById(`editDeadlineMonth_${id}`)?.value || '';
    const day = document.getElementById(`editDeadlineDay_${id}`)?.value || '';
    const hour = document.getElementById(`editDeadlineHour_${id}`)?.value || '';
    const minute = document.getElementById(`editDeadlineMinute_${id}`)?.value || '';
    
    if (!year && !month && !day && !hour && !minute) {
        return { valid: true, formatted: '', hasAnyValue: false };
    }
    
    if (!year || year.length !== 4) {
        return { valid: false, error: "Year must be 4 digits (e.g., 2026)", hasAnyValue: true };
    }
    
    if (!month || month.length !== 2) {
        return { valid: false, error: "Month must be 2 digits (e.g., 04)", hasAnyValue: true };
    }
    
    const monthNum = parseInt(month, 10);
    if (monthNum < 1 || monthNum > 12) {
        return { valid: false, error: "Month must be between 01 and 12", hasAnyValue: true };
    }
    
    if (!day || day.length !== 2) {
        return { valid: false, error: "Day must be 2 digits (e.g., 25)", hasAnyValue: true };
    }
    
    const dayNum = parseInt(day, 10);
    if (dayNum < 1 || dayNum > 31) {
        return { valid: false, error: "Day must be between 01 and 31", hasAnyValue: true };
    }
    
    if (!hour || hour.length !== 2) {
        return { valid: false, error: "Hour must be 2 digits (e.g., 14)", hasAnyValue: true };
    }
    
    const hourNum = parseInt(hour, 10);
    if (hourNum < 0 || hourNum > 23) {
        return { valid: false, error: "Hour must be between 00 and 23", hasAnyValue: true };
    }
    
    if (!minute || minute.length !== 2) {
        return { valid: false, error: "Minute must be 2 digits (e.g., 30)", hasAnyValue: true };
    }
    
    const minuteNum = parseInt(minute, 10);
    if (minuteNum < 0 || minuteNum > 59) {
        return { valid: false, error: "Minute must be between 00 and 59", hasAnyValue: true };
    }
    
    const formatted = `${year}-${month}-${day}T${hour}:${minute}`;
    
    const dateObj = new Date(formatted);
    if (isNaN(dateObj.getTime())) {
        return { valid: false, error: "Invalid date. Please check month and day values.", hasAnyValue: true };
    }
    
    return { valid: true, formatted: formatted, hasAnyValue: true };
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
    
    const deadlineResult = getEditDeadlineFromInputs(id);
    
    if (deadlineResult.hasAnyValue && !deadlineResult.valid) {
        alert(deadlineResult.error);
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
                deadline: deadlineResult.formatted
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
    clearDateTimeInputs('taskDeadline');
    
    const radioButtons = document.querySelectorAll('input[name="priority"]');
    for (const radio of radioButtons) {
        radio.checked = radio.value === "Low";
    }
}
