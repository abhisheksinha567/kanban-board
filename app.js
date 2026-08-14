/* =========================================================
   KANBAN BOARD APPLICATION
   ========================================================= */

/*
 * Application features:
 * - Task CRUD
 * - Native HTML5 drag and drop
 * - LocalStorage persistence
 * - Search
 * - Priority filtering
 * - Due dates
 * - Overdue highlighting
 * - Column task counts
 */


/* =========================================================
   CONSTANTS
   ========================================================= */

   const STORAGE_KEY = "kanban_tasks";

   const STATUSES = [
       "todo",
       "inprogress",
       "review",
       "done"
   ];
   
   
   /* =========================================================
      SAMPLE DATA
      ========================================================= */
   
   const SAMPLE_TASKS = [
       {
           id: 1,
           title: "Design homepage",
           description: "Create wireframes",
           priority: "high",
           status: "todo",
           dueDate: ""
       },
       {
           id: 2,
           title: "Setup CI/CD",
           description: "GitHub Actions pipeline",
           priority: "medium",
           status: "inprogress",
           dueDate: ""
       },
       {
           id: 3,
           title: "Write API docs",
           description: "OpenAPI specification",
           priority: "low",
           status: "review",
           dueDate: ""
       }
   ];
   
   
   /* =========================================================
      APPLICATION STATE
      ========================================================= */
   
   let tasks = [];
   
   let draggedTaskId = null;
   
   
   /* =========================================================
      DOM ELEMENTS
      ========================================================= */
   
   const addTaskBtn =
       document.getElementById("addTaskBtn");
   
   const taskModal =
       document.getElementById("taskModal");
   
   const closeModalBtn =
       document.getElementById("closeModalBtn");
   
   const cancelBtn =
       document.getElementById("cancelBtn");
   
   const taskForm =
       document.getElementById("taskForm");
   
   const modalTitle =
       document.getElementById("modalTitle");
   
   const taskIdInput =
       document.getElementById("taskId");
   
   const titleInput =
       document.getElementById("title");
   
   const descriptionInput =
       document.getElementById("description");
   
   const priorityInput =
       document.getElementById("priority");
   
   const dueDateInput =
       document.getElementById("dueDate");
   
   const searchInput =
       document.getElementById("searchInput");
   
   const priorityFilter =
       document.getElementById("priorityFilter");
   
   
   /* =========================================================
      INITIALIZATION
      ========================================================= */
   
   document.addEventListener(
       "DOMContentLoaded",
       initializeApp
   );
   
   
   /**
    * Initialize the Kanban application.
    */
   function initializeApp() {
   
       loadTasks();
   
       renderBoard();
   
       setupEventListeners();
   
   }
   
   
   /* =========================================================
      LOCAL STORAGE
      ========================================================= */
   
   
   /**
    * Load tasks from browser LocalStorage.
    *
    * If no saved tasks exist, sample data is loaded.
    */
   function loadTasks() {
   
       const savedTasks =
           localStorage.getItem(STORAGE_KEY);
   
   
       if (savedTasks) {
   
           try {
   
               tasks = JSON.parse(savedTasks);
   
           } catch (error) {
   
               console.error(
                   "Unable to parse saved tasks:",
                   error
               );
   
               tasks = [...SAMPLE_TASKS];
   
               saveTasks();
           }
   
       } else {
   
           tasks = [...SAMPLE_TASKS];
   
           saveTasks();
   
       }
   
   }
   
   
   /**
    * Save current tasks to LocalStorage.
    */
   function saveTasks() {
   
       localStorage.setItem(
           STORAGE_KEY,
           JSON.stringify(tasks)
       );
   
   }
   
   
   /* =========================================================
      EVENT LISTENERS
      ========================================================= */
   
   function setupEventListeners() {
   
       addTaskBtn.addEventListener(
           "click",
           () => openTaskModal()
       );
   
   
       closeModalBtn.addEventListener(
           "click",
           closeTaskModal
       );
   
   
       cancelBtn.addEventListener(
           "click",
           closeTaskModal
       );
   
   
       taskForm.addEventListener(
           "submit",
           handleTaskSubmit
       );
   
   
       searchInput.addEventListener(
           "input",
           renderBoard
       );
   
   
       priorityFilter.addEventListener(
           "change",
           renderBoard
       );
   
   
       /*
        * Clicking outside the modal closes it.
        */
       taskModal.addEventListener(
           "click",
           (event) => {
   
               if (
                   event.target === taskModal
               ) {
   
                   closeTaskModal();
   
               }
   
           }
       );
   
   
       /*
        * Escape closes the modal.
        */
       document.addEventListener(
           "keydown",
           (event) => {
   
               if (
                   event.key === "Escape" &&
                   !taskModal.classList.contains("hidden")
               ) {
   
                   closeTaskModal();
   
               }
   
           }
       );
   
   
       setupDropZones();
   
   }
   
   
   /* =========================================================
      RENDER BOARD
      ========================================================= */
   
   
   /**
    * Render all tasks according to the current filters.
    */
   function renderBoard() {
   
       const searchTerm =
           searchInput.value
               .trim()
               .toLowerCase();
   
       const selectedPriority =
           priorityFilter.value;
   
   
       STATUSES.forEach(status => {
   
           const taskList =
               document.querySelector(
                   `.task-list[data-status="${status}"]`
               );
   
   
           const column =
               document.querySelector(
                   `.kanban-column[data-status="${status}"]`
               );
   
   
           const countElement =
               column.querySelector(
                   ".column-count"
               );
   
   
           taskList.innerHTML = "";
   
   
           const filteredTasks =
               tasks.filter(task => {
   
                   const matchesStatus =
                       task.status === status;
   
   
                   const matchesSearch =
                       task.title
                           .toLowerCase()
                           .includes(searchTerm) ||
   
                       task.description
                           .toLowerCase()
                           .includes(searchTerm);
   
   
                   const matchesPriority =
                       selectedPriority === "all" ||
                       task.priority === selectedPriority;
   
   
                   return (
                       matchesStatus &&
                       matchesSearch &&
                       matchesPriority
                   );
   
               });
   
   
           countElement.textContent =
               filteredTasks.length;
   
   
           if (filteredTasks.length === 0) {
   
               taskList.innerHTML = `
                   <div class="empty-state">
                       No tasks here
                   </div>
               `;
   
               return;
   
           }
   
   
           filteredTasks.forEach(task => {
   
               taskList.appendChild(
                   createTaskCard(task)
               );
   
           });
   
       });
   
   }
   
   
   /* =========================================================
      CREATE TASK CARD
      ========================================================= */
   
   
   /**
    * Create a DOM element representing a task.
    *
    * @param {Object} task - Task data.
    * @returns {HTMLElement} Task card.
    */
   function createTaskCard(task) {
   
       const card =
           document.createElement("article");
   
   
       card.className = "task-card";
   
       card.draggable = true;
   
       card.dataset.taskId = task.id;
   
   
       const overdue =
           isOverdue(task);
   
   
       if (overdue) {
   
           card.classList.add("overdue");
   
       }
   
   
       const formattedDate =
           formatDueDate(task.dueDate);
   
   
       card.innerHTML = `
           <div class="task-actions">
   
               <button
                   class="icon-btn edit-btn"
                   title="Edit task"
                   aria-label="Edit task"
               >
                   ✎
               </button>
   
               <button
                   class="icon-btn delete-btn"
                   title="Delete task"
                   aria-label="Delete task"
               >
                   ×
               </button>
   
           </div>
   
   
           <h3 class="task-title">
               ${escapeHtml(task.title)}
           </h3>
   
   
           <p class="task-description">
               ${escapeHtml(task.description || "No description")}
           </p>
   
   
           <div class="task-footer">
   
               <span class="priority priority-${task.priority}">
                   ${task.priority}
               </span>
   
   
               ${
                   formattedDate
                       ? `
                           <span class="due-date ${
                               overdue ? "overdue" : ""
                           }">
                               ${overdue ? "Overdue · " : ""}
                               ${formattedDate}
                           </span>
                       `
                       : ""
               }
   
           </div>
       `;
   
   
       /*
        * Edit button
        */
       card
           .querySelector(".edit-btn")
           .addEventListener(
               "click",
               () => editTask(task.id)
           );
   
   
       /*
        * Delete button
        */
       card
           .querySelector(".delete-btn")
           .addEventListener(
               "click",
               () => deleteTask(task.id)
           );
   
   
       /*
        * Drag events
        */
       card.addEventListener(
           "dragstart",
           handleDragStart
       );
   
   
       card.addEventListener(
           "dragend",
           handleDragEnd
       );
   
   
       return card;
   
   }
   
   
   /* =========================================================
      ADD / EDIT TASK
      ========================================================= */
   
   
   /**
    * Open the task modal.
    *
    * @param {Object|null} task - Existing task when editing.
    */
   function openTaskModal(task = null) {
   
       taskForm.reset();
   
   
       if (task) {
   
           modalTitle.textContent =
               "Edit Task";
   
   
           taskIdInput.value =
               task.id;
   
   
           titleInput.value =
               task.title;
   
   
           descriptionInput.value =
               task.description;
   
   
           priorityInput.value =
               task.priority;
   
   
           dueDateInput.value =
               task.dueDate || "";
   
       } else {
   
           modalTitle.textContent =
               "Add Task";
   
   
           taskIdInput.value =
               "";
   
   
           priorityInput.value =
               "medium";
   
       }
   
   
       taskModal.classList.remove(
           "hidden"
       );
   
   
       setTimeout(
           () => titleInput.focus(),
           50
       );
   
   }
   
   
   /**
    * Close task modal.
    */
   function closeTaskModal() {
   
       taskModal.classList.add(
           "hidden"
       );
   
   }
   
   
   /**
    * Handle task form submission.
    *
    * @param {Event} event - Submit event.
    */
   function handleTaskSubmit(event) {
   
       event.preventDefault();
   
   
       const title =
           titleInput.value.trim();
   
   
       const description =
           descriptionInput.value.trim();
   
   
       const priority =
           priorityInput.value;
   
   
       const dueDate =
           dueDateInput.value;
   
   
       if (!title) {
   
           titleInput.focus();
   
           return;
   
       }
   
   
       const existingId =
           taskIdInput.value;
   
   
       if (existingId) {
   
           const task =
               tasks.find(
                   item =>
                       String(item.id) ===
                       String(existingId)
               );
   
   
           if (task) {
   
               task.title =
                   title;
   
               task.description =
                   description;
   
               task.priority =
                   priority;
   
               task.dueDate =
                   dueDate;
   
           }
   
       } else {
   
           const newTask = {
   
               id: Date.now(),
   
               title,
   
               description,
   
               priority,
   
               status: "todo",
   
               dueDate
   
           };
   
   
           tasks.push(newTask);
   
       }
   
   
       saveTasks();
   
       renderBoard();
   
       closeTaskModal();
   
   }
   
   
   /* =========================================================
      EDIT TASK
      ========================================================= */
   
   
   /**
    * Edit an existing task.
    *
    * @param {number} taskId - Task identifier.
    */
   function editTask(taskId) {
   
       const task =
           tasks.find(
               item => item.id === taskId
           );
   
   
       if (!task) {
   
           return;
   
       }
   
   
       openTaskModal(task);
   
   }
   
   
   /* =========================================================
      DELETE TASK
      ========================================================= */
   
   
   /**
    * Delete a task after confirmation.
    *
    * @param {number} taskId - Task identifier.
    */
   function deleteTask(taskId) {
   
       const task =
           tasks.find(
               item => item.id === taskId
           );
   
   
       if (!task) {
   
           return;
   
       }
   
   
       const confirmed =
           window.confirm(
               `Delete "${task.title}"?`
           );
   
   
       if (!confirmed) {
   
           return;
   
       }
   
   
       tasks =
           tasks.filter(
               item => item.id !== taskId
           );
   
   
       saveTasks();
   
       renderBoard();
   
   }
   
   
   /* =========================================================
      DRAG AND DROP
      ========================================================= */
   
   
   /**
    * Set up Kanban column drop zones.
    */
   function setupDropZones() {
   
       const columns =
           document.querySelectorAll(
               ".kanban-column"
           );
   
   
       columns.forEach(column => {
   
           column.addEventListener(
               "dragover",
               handleDragOver
           );
   
   
           column.addEventListener(
               "dragleave",
               handleDragLeave
           );
   
   
           column.addEventListener(
               "drop",
               handleDrop
           );
   
       });
   
   }
   
   
   /**
    * Start dragging a task.
    *
    * @param {DragEvent} event
    */
   function handleDragStart(event) {
   
       draggedTaskId =
           Number(
               event.currentTarget.dataset.taskId
           );
   
   
       event.currentTarget.classList.add(
           "dragging"
       );
   
   
       event.dataTransfer.effectAllowed =
           "move";
   
   
       event.dataTransfer.setData(
           "text/plain",
           String(draggedTaskId)
       );
   
   }
   
   
   /**
    * End dragging.
    *
    * @param {DragEvent} event
    */
   function handleDragEnd(event) {
   
       event.currentTarget.classList.remove(
           "dragging"
       );
   
   
       document
           .querySelectorAll(".kanban-column")
           .forEach(column => {
   
               column.classList.remove(
                   "drag-over"
               );
   
           });
   
   
       draggedTaskId = null;
   
   }
   
   
   /**
    * Handle dragging over a column.
    *
    * @param {DragEvent} event
    */
   function handleDragOver(event) {
   
       event.preventDefault();
   
   
       event.dataTransfer.dropEffect =
           "move";
   
   
       const column =
           event.currentTarget;
   
   
       column.classList.add(
           "drag-over"
       );
   
   }
   
   
   /**
    * Handle leaving a column.
    *
    * @param {DragEvent} event
    */
   function handleDragLeave(event) {
   
       const column =
           event.currentTarget;
   
   
       /*
        * Only remove the highlight when the
        * pointer actually leaves the column.
        */
       if (
           !column.contains(
               event.relatedTarget
           )
       ) {
   
           column.classList.remove(
               "drag-over"
           );
   
       }
   
   }
   
   
   /**
    * Handle dropping a task.
    *
    * @param {DragEvent} event
    */
   function handleDrop(event) {
   
       event.preventDefault();
   
   
       const column =
           event.currentTarget;
   
   
       const newStatus =
           column.dataset.status;
   
   
       const taskId =
           draggedTaskId ||
           Number(
               event.dataTransfer.getData(
                   "text/plain"
               )
           );
   
   
       const task =
           tasks.find(
               item => item.id === taskId
           );
   
   
       if (!task) {
   
           return;
   
       }
   
   
       task.status =
           newStatus;
   
   
       saveTasks();
   
       renderBoard();
   
   
       column.classList.remove(
           "drag-over"
       );
   
   
       draggedTaskId = null;
   
   }
   
   
   /* =========================================================
      DATE HELPERS
      ========================================================= */
   
   
   /**
    * Check whether a task is overdue.
    *
    * @param {Object} task
    * @returns {boolean}
    */
   function isOverdue(task) {
   
       if (
           !task.dueDate ||
           task.status === "done"
       ) {
   
           return false;
   
       }
   
   
       const today =
           new Date();
   
       today.setHours(
           0,
           0,
           0,
           0
       );
   
   
       const due =
           new Date(
               `${task.dueDate}T00:00:00`
           );
   
   
       return due < today;
   
   }
   
   
   /**
    * Format an ISO date for display.
    *
    * @param {string} dateString
    * @returns {string}
    */
   function formatDueDate(dateString) {
   
       if (!dateString) {
   
           return "";
   
       }
   
   
       const date =
           new Date(
               `${dateString}T00:00:00`
           );
   
   
       if (Number.isNaN(date.getTime())) {
   
           return "";
   
       }
   
   
       return date.toLocaleDateString(
           undefined,
           {
               month: "short",
               day: "numeric"
           }
       );
   
   }
   
   
   /* =========================================================
      SECURITY / HTML ESCAPING
      ========================================================= */
   
   
   /**
    * Escape user-provided text before inserting
    * it into HTML.
    *
    * @param {string} value
    * @returns {string}
    */
   function escapeHtml(value) {
   
       return String(value)
           .replaceAll("&", "&amp;")
           .replaceAll("<", "&lt;")
           .replaceAll(">", "&gt;")
           .replaceAll('"', "&quot;")
           .replaceAll("'", "&#039;");
   
   }