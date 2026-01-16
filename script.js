// Estado de la aplicación
let subjectCount = 0;

// Elementos del DOM
const studentNameInput = document.getElementById('studentName');
const subjectsContainer = document.getElementById('subjectsContainer');
const addSubjectBtn = document.getElementById('addSubject');
const calculateBtn = document.getElementById('calculateBtn');
const resetBtn = document.getElementById('resetBtn');
const errorMessage = document.getElementById('errorMessage');
const resultsCard = document.getElementById('resultsCard');

// Event Listeners
addSubjectBtn.addEventListener('click', addSubject);
calculateBtn.addEventListener('click', calculateResults);
resetBtn.addEventListener('click', resetForm);

// Inicializar con 5 materias
function init() {
    for (let i = 0; i < 5; i++) {
        addSubject();
    }
}

// Agregar una materia
function addSubject() {
    subjectCount++;
    
    const subjectItem = document.createElement('div');
    subjectItem.className = 'subject-item';
    subjectItem.dataset.id = subjectCount;
    
    subjectItem.innerHTML = `
        <div class="input-group">
            <label>Materia</label>
            <input 
                type="text" 
                class="input subject-name" 
                placeholder="Ej: Matemáticas"
                data-id="${subjectCount}"
            >
        </div>
        <div class="input-group">
            <label>Calificación</label>
            <input 
                type="number" 
                class="input subject-grade" 
                placeholder="0-10"
                min="0"
                max="10"
                step="0.1"
                data-id="${subjectCount}"
            >
        </div>
        <button class="btn-remove" onclick="removeSubject(${subjectCount})">
            🗑️
        </button>
    `;
    
    subjectsContainer.appendChild(subjectItem);
}

// Remover una materia
function removeSubject(id) {
    const subjectItem = document.querySelector(`[data-id="${id}"]`).closest('.subject-item');
    subjectItem.style.animation = 'slideOut 0.3s ease';
    
    setTimeout(() => {
        subjectItem.remove();
    }, 300);
}

// Validar datos
function validateData() {
    const studentName = studentNameInput.value.trim();
    
    if (!studentName) {
        showError('Por favor, ingresa el nombre del estudiante.');
        return false;
    }
    
    const subjectNames = document.querySelectorAll('.subject-name');
    const subjectGrades = document.querySelectorAll('.subject-grade');
    
    if (subjectNames.length === 0) {
        showError('Debes agregar al menos una materia.');
        return false;
    }
    
    for (let i = 0; i < subjectNames.length; i++) {
        const name = subjectNames[i].value.trim();
        const grade = subjectGrades[i].value.trim();
        
        if (!name) {
            showError(`La materia ${i + 1} no tiene nombre.`);
            subjectNames[i].focus();
            return false;
        }
        
        if (!grade) {
            showError(`La materia "${name}" no tiene calificación.`);
            subjectGrades[i].focus();
            return false;
        }
        
        const gradeNum = parseFloat(grade);
        
        if (isNaN(gradeNum) || gradeNum < 0 || gradeNum > 10) {
            showError(`La calificación de "${name}" debe estar entre 0 y 10.`);
            subjectGrades[i].focus();
            return false;
        }
    }
    
    hideError();
    return true;
}

// Mostrar error
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
    errorMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Ocultar error
function hideError() {
    errorMessage.classList.add('hidden');
}

// Calcular resultados
function calculateResults() {
    if (!validateData()) {
        return;
    }
    
    const studentName = studentNameInput.value.trim();
    const subjectNames = document.querySelectorAll('.subject-name');
    const subjectGrades = document.querySelectorAll('.subject-grade');
    
    const subjects = [];
    let totalGrade = 0;
    let passedCount = 0;
    let failedCount = 0;
    let highestGrade = -Infinity;
    let lowestGrade = Infinity;
    let highestSubject = '';
    let lowestSubject = '';
    
    // Recopilar datos y calcular estadísticas
    for (let i = 0; i < subjectNames.length; i++) {
        const name = subjectNames[i].value.trim();
        const grade = parseFloat(subjectGrades[i].value.trim());
        
        subjects.push({ name, grade });
        totalGrade += grade;
        
        if (grade >= 7) {
            passedCount++;
        } else {
            failedCount++;
        }
        
        if (grade > highestGrade) {
            highestGrade = grade;
            highestSubject = name;
        }
        
        if (grade < lowestGrade) {
            lowestGrade = grade;
            lowestSubject = name;
        }
    }
    
    const average = totalGrade / subjects.length;
    const isPassed = average >= 7;
    
    // Mostrar resultados
    displayResults({
        studentName,
        subjects,
        average,
        passedCount,
        failedCount,
        highestGrade,
        lowestGrade,
        highestSubject,
        lowestSubject,
        isPassed
    });
}

// Mostrar resultados
function displayResults(data) {
    // Actualizar nombre del estudiante
    document.getElementById('studentNameDisplay').textContent = data.studentName;
    
    // Actualizar estadísticas
    document.getElementById('averageDisplay').textContent = data.average.toFixed(2);
    document.getElementById('passedDisplay').textContent = data.passedCount;
    document.getElementById('failedDisplay').textContent = data.failedCount;
    document.getElementById('highestDisplay').textContent = 
        `${data.highestGrade.toFixed(1)} (${data.highestSubject})`;
    document.getElementById('lowestDisplay').textContent = 
        `${data.lowestGrade.toFixed(1)} (${data.lowestSubject})`;
    
    // Actualizar banner de estado
    const statusBanner = document.getElementById('statusBanner');
    const statusIcon = statusBanner.querySelector('.status-icon');
    const statusText = statusBanner.querySelector('.status-text');
    
    if (data.isPassed) {
        statusBanner.className = 'status-banner approved';
        statusIcon.textContent = '🎉';
        statusText.textContent = '¡Felicidades! Has aprobado el curso';
        resultsCard.classList.add('approved');
        resultsCard.classList.remove('failed');
    } else {
        statusBanner.className = 'status-banner failed';
        statusIcon.textContent = '📚';
        statusText.textContent = 'Necesitas mejorar tu promedio';
        resultsCard.classList.add('failed');
        resultsCard.classList.remove('approved');
    }
    
    // Mostrar desglose de materias
    const subjectsBreakdown = document.getElementById('subjectsBreakdown');
    subjectsBreakdown.innerHTML = '';
    
    data.subjects.forEach(subject => {
        const isPassed = subject.grade >= 7;
        const item = document.createElement('div');
        item.className = `breakdown-item ${isPassed ? 'passed' : 'failed'}`;
        
        item.innerHTML = `
            <span class="breakdown-subject">${subject.name}</span>
            <span class="breakdown-grade ${isPassed ? 'passed' : 'failed'}">
                ${subject.grade.toFixed(1)}
                <span class="grade-badge">${isPassed ? '✓' : '✗'}</span>
            </span>
        `;
        
        subjectsBreakdown.appendChild(item);
    });
    
    // Mostrar tarjeta de resultados
    resultsCard.classList.remove('hidden');
    resultsCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Reiniciar formulario
function resetForm() {
    // Limpiar nombre del estudiante
    studentNameInput.value = '';
    
    // Limpiar materias
    subjectsContainer.innerHTML = '';
    subjectCount = 0;
    
    // Ocultar error y resultados
    hideError();
    resultsCard.classList.add('hidden');
    
    // Reinicializar con 5 materias
    init();
    
    // Scroll al inicio
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Animación de salida para remover materias
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(-100%);
        }
    }
`;
document.head.appendChild(style);

// Inicializar la aplicación
init();
