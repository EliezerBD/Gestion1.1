// Datos de ejemplo para los gráficos
const docTypeData = {
    labels: ['Facturas', 'Recibos', 'Cotizaciones', 'Otros'],
    datasets: [{
        data: [45, 30, 15, 10],
        backgroundColor: [
            '#4361ee',
            '#4cc9f0',
            '#f72585',
            '#7209b7'
        ],
        borderWidth: 0
    }]
};

const trendData = {
    labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul'],
    datasets: [{
        label: 'Facturas',
        data: [65, 59, 80, 81, 56, 55, 70],
        backgroundColor: 'rgba(67, 97, 238, 0.1)',
        borderColor: '#4361ee',
        borderWidth: 3,
        tension: 0.4,
        fill: true
    }, {
        label: 'Recibos',
        data: [28, 48, 40, 19, 86, 27, 45],
        backgroundColor: 'rgba(76, 201, 240, 0.1)',
        borderColor: '#4cc9f0',
        borderWidth: 3,
        tension: 0.4,
        fill: true
    }, {
        label: 'Cotizaciones',
        data: [35, 25, 45, 30, 40, 35, 25],
        backgroundColor: 'rgba(247, 37, 133, 0.1)',
        borderColor: '#f72585',
        borderWidth: 3,
        tension: 0.4,
        fill: true
    }]
};

// Variables globales para los gráficos
let docTypeChart, trendChart;

// Inicializar gráficos
function initializeCharts() {
    // Gráfico de distribución por tipo de documento
    const docTypeCtx = document.getElementById('docTypeChart').getContext('2d');
    docTypeChart = new Chart(docTypeCtx, {
        type: 'doughnut',
        data: docTypeData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
            plugins: {
                legend: {
                    display: false // Disable default legend
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = Math.round((value / total) * 100);
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });

    // Gráfico de tendencia mensual
    const trendCtx = document.getElementById('trendChart').getContext('2d');
    trendChart = new Chart(trendCtx, {
        type: 'line',
        data: trendData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false // Disable default legend
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        drawBorder: false
                    },
                    ticks: {
                        precision: 0
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });

    // Generate custom legends
    generateLegend(docTypeChart, 'docTypeLegend');
    generateLegend(trendChart, 'trendLegend');
}

// Function to generate custom HTML legend
function generateLegend(chart, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = ''; // Clear previous legend

    const items = chart.data.datasets[0].data.map((data, index) => {
        // For line charts with multiple datasets, we iterate over datasets instead
        if (chart.config.type === 'line') {
            return chart.data.datasets[index];
        }
        return {
            text: chart.data.labels[index],
            fillStyle: chart.data.datasets[0].backgroundColor[index],
            hidden: false,
            index: index
        };
    });

    // Handle line chart specifically (iterating over datasets)
    if (chart.config.type === 'line') {
        chart.data.datasets.forEach((dataset, index) => {
            const item = document.createElement('div');
            item.className = 'legend-item';

            const colorBox = document.createElement('span');
            colorBox.className = 'legend-color';
            colorBox.style.backgroundColor = dataset.borderColor;

            const text = document.createTextNode(dataset.label);

            item.appendChild(colorBox);
            item.appendChild(text);

            item.onclick = () => {
                const meta = chart.getDatasetMeta(index);
                meta.hidden = meta.hidden === null ? !chart.data.datasets[index].hidden : null;

                if (meta.hidden) {
                    item.classList.add('hidden');
                } else {
                    item.classList.remove('hidden');
                }

                chart.update();
            };

            container.appendChild(item);
        });
        return;
    }

    // Handle doughnut/pie chart (iterating over data points)
    items.forEach(legendItem => {
        const item = document.createElement('div');
        item.className = 'legend-item';

        const colorBox = document.createElement('span');
        colorBox.className = 'legend-color';
        colorBox.style.backgroundColor = legendItem.fillStyle;

        const text = document.createTextNode(legendItem.text);

        item.appendChild(colorBox);
        item.appendChild(text);

        item.onclick = () => {
            chart.toggleDataVisibility(legendItem.index);
            item.classList.toggle('hidden');
            chart.update();
        };

        container.appendChild(item);
    });
}

// Función para mostrar notificación
function showNotification(message, duration = 3000) {
    const notification = document.getElementById('notification');
    const messageElement = document.getElementById('notificationMessage');

    messageElement.textContent = message;
    notification.classList.add('show');

    setTimeout(() => {
        notification.classList.remove('show');
    }, duration);
}

// Función para filtrar actividad
function filterActivity() {
    const filterValue = document.getElementById('activityFilter').value;
    const searchValue = document.getElementById('activitySearch').value.toLowerCase();
    const activityItems = document.querySelectorAll('.activity-item');
    let visibleItems = 0;

    activityItems.forEach(item => {
        const type = item.getAttribute('data-type');
        const title = item.querySelector('.activity-title').textContent.toLowerCase();
        const company = item.querySelector('.activity-meta span:first-child').textContent.toLowerCase();

        const typeMatch = filterValue === 'all' || type === filterValue;
        const searchMatch = searchValue === '' ||
            title.includes(searchValue) ||
            company.includes(searchValue);

        if (typeMatch && searchMatch) {
            item.style.display = 'flex';
            visibleItems++;
        } else {
            item.style.display = 'none';
        }
    });

    // Mostrar estado vacío si no hay resultados
    const activityList = document.getElementById('activityList');
    let emptyState = activityList.querySelector('.empty-state');

    if (visibleItems === 0) {
        if (!emptyState) {
            emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            emptyState.innerHTML = `
                <i class="fas fa-search"></i>
                <h3>No se encontraron resultados</h3>
                <p>Intenta con otros términos de búsqueda o ajusta los filtros</p>
            `;
            activityList.appendChild(emptyState);
        }
    } else if (emptyState) {
        emptyState.remove();
    }
}

// Función para actualizar datos en tiempo real
function updateRealTimeData() {
    // Simular carga
    const cards = document.querySelectorAll('.stat-card');
    cards.forEach(card => {
        const valueElement = card.querySelector('.stat-card-value');
        valueElement.innerHTML = '<span class="loading"></span>';
    });

    // Simular delay de red
    setTimeout(() => {
        document.querySelectorAll('.stat-card-value').forEach(card => {
            const currentValue = parseInt(card.textContent.replace(/,/g, '') || '0');
            const randomChange = Math.floor(Math.random() * 10) - 2; // -2 a +7
            const newValue = Math.max(0, currentValue + randomChange);
            card.textContent = newValue.toLocaleString();
        });

        // Actualizar gráficos con datos aleatorios
        if (docTypeChart) {
            docTypeChart.data.datasets[0].data = [
                Math.floor(Math.random() * 50) + 30,
                Math.floor(Math.random() * 40) + 20,
                Math.floor(Math.random() * 30) + 10,
                Math.floor(Math.random() * 20) + 5
            ];
            docTypeChart.update('none');
        }

        if (trendChart) {
            trendChart.data.datasets.forEach(dataset => {
                dataset.data = dataset.data.map(() => Math.floor(Math.random() * 100) + 10);
            });
            trendChart.update('none');
        }

        showNotification('Datos actualizados correctamente');
    }, 1500);
}

// Sidebar toggle functionality
document.getElementById('sidebarToggle').addEventListener('click', function () {
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');
    const overlay = document.getElementById('sidebarOverlay');

    sidebar.classList.toggle('collapsed');
    mainContent.classList.toggle('expanded');

    // Solo activar overlay en móvil/tablet (menos de 768px)
    if (window.innerWidth <= 768) {
        overlay.classList.toggle('active');
    }
});

// Close sidebar when clicking overlay (mobile)
document.getElementById('sidebarOverlay').addEventListener('click', function () {
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');
    const overlay = document.getElementById('sidebarOverlay');

    sidebar.classList.add('collapsed');
    mainContent.classList.add('expanded');
    overlay.classList.remove('active');
});

// Close sidebar button (mobile)
document.getElementById('sidebarClose').addEventListener('click', function () {
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');
    const overlay = document.getElementById('sidebarOverlay');

    sidebar.classList.add('collapsed');
    mainContent.classList.add('expanded');
    overlay.classList.remove('active');
});

// Event Listeners
document.getElementById('activityFilter').addEventListener('change', filterActivity);
document.getElementById('activitySearch').addEventListener('input', filterActivity);
document.getElementById('timeRange').addEventListener('change', function () {
    showNotification(`Período cambiado a: ${this.options[this.selectedIndex].text}`);
});
document.getElementById('docTypeFilter').addEventListener('change', function () {
    showNotification(`Filtro aplicado: ${this.options[this.selectedIndex].text}`);
});

// Inicializar la aplicación
window.onload = function () {
    initializeCharts();

    // Simular actualización de datos en tiempo real cada 30 segundos
    setInterval(updateRealTimeData, 30000);

    // Mostrar notificación de bienvenida
    setTimeout(() => {
        showNotification('Bienvenido al Dashboard de FacturaFlow');
    }, 1000);
};
