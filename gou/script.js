/**
 * Gaussian Elimination Solver - Professional Logic
 * Features: Step-by-Step, Keyboard Navigation, Auto-Solving
 */

// 1. توليد المصفوفة بناءً على عدد المجاهيل
function generateMatrix() {
    const n = document.getElementById('size').value;
    const wrapper = document.getElementById('matrix-wrapper');
    const section = document.getElementById('matrix-section');
    
    // إظهار القسم الخاص بالمصفوفة وتفريغ المحتوى القديم
    wrapper.innerHTML = "";
    section.style.display = "block";
    document.getElementById('steps-container').innerHTML = "";

    for (let i = 0; i < n; i++) {
        let row = document.createElement('div');
        row.className = 'matrix-row';

        for (let j = 0; j <= n; j++) {
            // إضافة الخط الفاصل الجمالي قبل عمود النواتج (الحد المطلق)
            if (j == n) {
                let divider = document.createElement('div');
                divider.className = 'divider';
                row.appendChild(divider);
            }

            let input = document.createElement('input');
            input.type = 'number';
            input.id = `v-${i}-${j}`;
            input.placeholder = (j == n) ? 'b' : `x${j+1}`;
            input.value = ""; // ترك الخانة فارغة بدلاً من 0 لسهولة الإدخال
            row.appendChild(input);
        }
        wrapper.appendChild(row);
    }

    // تفعيل ميزة التنقل بالـ Enter فور توليد المصفوفة
    setupKeyboardNavigation();
}

// 2. ميزة التنقل الذكي داخل المصفوفة باستخدام Enter
function setupKeyboardNavigation() {
    const wrapper = document.getElementById('matrix-wrapper');
    
    wrapper.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            
            const inputs = Array.from(wrapper.querySelectorAll('input'));
            const currentIndex = inputs.indexOf(e.target);
            
            if (currentIndex > -1 && currentIndex < inputs.length - 1) {
                // الانتقال للخانة التالية وتحديد النص الموجود فيها
                inputs[currentIndex + 1].focus();
                inputs[currentIndex + 1].select();
            } else if (currentIndex === inputs.length - 1) {
                // إذا وصل للمربع الأخير وضغط Enter، يبدأ الحل مباشرة
                solve();
            }
        }
    });
}

// 3. المحرك الرئيسي لحل المعادلات بطريقة جاوس
function solve() {
    const n = parseInt(document.getElementById('size').value);
    let matrix = [];
    const container = document.getElementById('steps-container');
    container.innerHTML = "<h2>Step-by-Step Solution</h2>";

    // قراءة البيانات من واجهة المستخدم وتحويلها لمصفوفة برمجية
    for (let i = 0; i < n; i++) {
        matrix[i] = [];
        for (let j = 0; j <= n; j++) {
            let val = parseFloat(document.getElementById(`v-${i}-${j}`).value);
            matrix[i][j] = isNaN(val) ? 0 : val;
        }
    }

    // عرض الحالة الأصلية للمصفوفة
    addStepToUI("Original Augmented Matrix", matrix, n);

    // --- المرحلة الأولى: الحذف الأمامي (Forward Elimination) ---
    for (let i = 0; i < n; i++) {
        // الارتكاز (Pivoting): البحث عن أكبر قيمة في العمود لتجنب القسمة على صفر
        let maxRow = i;
        for (let k = i + 1; k < n; k++) {
            if (Math.abs(matrix[k][i]) > Math.abs(matrix[i][i])) maxRow = k;
        }

        // تبديل الصفوف إذا لزم الأمر
        if (maxRow !== i) {
            [matrix[i], matrix[maxRow]] = [matrix[maxRow], matrix[i]];
            addStepToUI(`Pivoting: Swap Row ${i+1} with Row ${maxRow+1}`, matrix, n);
        }

        // تصفير العناصر الموجودة أسفل عنصر الارتكاز
        for (let k = i + 1; k < n; k++) {
            if (matrix[i][i] === 0) continue; // تجنب القسمة على صفر

            let factor = matrix[k][i] / matrix[i][i];
            for (let j = i; j <= n; j++) {
                matrix[k][j] -= factor * matrix[i][j];
            }
            addStepToUI(`Elimination: Row ${k+1} = Row ${k+1} - (${factor.toFixed(2)}) * Row ${i+1}`, matrix, n);
        }
    }

    // --- المرحلة الثانية: التعويض الخلفي (Back Substitution) ---
    let x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
        if (matrix[i][i] === 0) continue; 
        
        let sum = 0;
        for (let j = i + 1; j < n; j++) {
            sum += matrix[i][j] * x[j];
        }
        x[i] = (matrix[i][n] - sum) / matrix[i][i];
    }

    // عرض النتائج النهائية بشكل أنيق
    displayFinalResults(x);
}

// 4. وظيفة مساعدة لرسم المصفوفة في كل خطوة
function addStepToUI(title, matrix, n) {
    const container = document.getElementById('steps-container');
    let card = document.createElement('div');
    card.className = 'step-card';
    
    let html = `<div class="step-header">${title}</div><div class="matrix-grid">`;
    for(let i=0; i<n; i++) {
        html += `<div class="matrix-row">`;
        for(let j=0; j<=n; j++) {
            if(j == n) html += '<div class="divider" style="height:20px"></div>';
            // تقريب الأرقام لخانة واحدة للعرض الجمالي
            let val = matrix[i][j].toFixed(1);
            html += `<span style="width:55px; text-align:center; font-family:monospace">${val}</span>`;
        }
        html += `</div>`;
    }
    card.innerHTML = html + `</div>`;
    container.appendChild(card);
}

// 5. عرض النتيجة النهائية بستايل البطاقة الخضراء
function displayFinalResults(results) {
    const container = document.getElementById('steps-container');
    let resCard = document.createElement('div');
    resCard.className = 'step-card';
    resCard.id = 'final-result-card';
    resCard.style.borderLeft = "6px solid #27ae60";
    resCard.style.background = "#f0fff4";

    let html = `<div class="step-header" style="color:#27ae60">✅ Final Results Found</div>`;
    results.forEach((val, i) => {
        html += `<p style="font-size:1.1rem"><b>Variable X<sub>${i+1}</sub></b> = <span class="result-val">${val.toFixed(3)}</span></p>`;
    });

    resCard.innerHTML = html;
    container.appendChild(resCard);
    
    // سكرول تلقائي لآخر النتيجة
    resCard.scrollIntoView({ behavior: 'smooth' });
}