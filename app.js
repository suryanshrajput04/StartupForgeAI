/**
 * Foundry AI - Core Agentic Simulation Engine
 */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const elements = {
        startupIdea: document.getElementById('startup-idea'),
        techStack: document.getElementById('tech-stack'),
        targetPlatform: document.getElementById('target-platform'),
        agentSpeed: document.getElementById('agent-speed'),
        speedVal: document.getElementById('speed-val'),
        btnLaunch: document.getElementById('btn-launch'),
        btnReset: document.getElementById('btn-reset'),
        engineDot: document.getElementById('engine-dot'),
        engineStatusText: document.getElementById('engine-status-text'),
        engineProgress: document.getElementById('engine-progress'),
        activeStageLabel: document.getElementById('active-stage-label'),
        pipelineProgressLine: document.getElementById('pipeline-progress-line'),
        consoleStream: document.getElementById('console-stream'),
        btnClearConsole: document.getElementById('btn-clear-console'),
        workspaceTabs: document.getElementById('workspace-tabs'),
        btnDownloadBundle: document.getElementById('btn-download-bundle'),
        chatMessages: document.getElementById('chat-messages'),
        chatInput: document.getElementById('chat-input'),
        btnSendChat: document.getElementById('btn-send-chat'),
        
        // Tab Placeholders
        marketPlaceholder: document.getElementById('market-placeholder'),
        brandingPlaceholder: document.getElementById('branding-placeholder'),
        architecturePlaceholder: document.getElementById('architecture-placeholder'),
        codePlaceholder: document.getElementById('code-placeholder'),

        // Tab Content Areas
        marketContent: document.getElementById('market-content'),
        brandingContent: document.getElementById('branding-content'),
        architectureContent: document.getElementById('architecture-content'),
        ideWorkspace: document.getElementById('ide-workspace'),

        // Specific Deliverable Sub-items
        marketTam: document.getElementById('market-tam'),
        marketDensity: document.getElementById('market-density'),
        marketBreakeven: document.getElementById('market-breakeven'),
        marketMarkdown: document.getElementById('market-markdown'),
        brandNames: document.getElementById('brand-names'),
        brandSwatches: document.getElementById('brand-swatches'),
        brandTypography: document.getElementById('brand-typography'),
        brandingMarkdown: document.getElementById('branding-markdown'),
        dbTables: document.getElementById('db-tables'),
        apiEndpoints: document.getElementById('api-endpoints'),
        architectureMarkdown: document.getElementById('architecture-markdown'),
        fileExplorerTree: document.getElementById('file-explorer-tree'),
        currentFilename: document.getElementById('current-filename'),
        codeDisplay: document.getElementById('code-display'),
        btnCopyCode: document.getElementById('btn-copy-code')
    };

    // State Variables
    let isRunning = false;
    let currentStage = 0;
    let currentSpeed = 2; // 1: Slow, 2: Normal, 3: Fast
    let activeTab = 'tab-market';
    let generatedData = null;
    let selectedFile = null;
    let chartInstance = null;
    let stepTimer = null;

    // Agent Configs & Avatars
    const agents = [
        { id: 1, name: 'Sybilla', role: 'Market Researcher', avatar: '📊', color: 'cyan' },
        { id: 2, name: 'Vance', role: 'Business Planner', avatar: '💡', color: 'yellow' },
        { id: 3, name: 'Finley', role: 'Financial Analyst', avatar: '💰', color: 'emerald' },
        { id: 4, name: 'Aura', role: 'Branding Specialist', avatar: '🎨', color: 'pink' },
        { id: 5, name: 'Aria', role: 'Software Architect', avatar: '🏗️', color: 'cyan' },
        { id: 6, name: 'Devin', role: 'Software Engineer', avatar: '💻', color: 'violet' },
        { id: 7, name: 'Quinn', role: 'QA & Doc Engineer', avatar: '🧪', color: 'amber' },
        { id: 8, name: 'Pierce', role: 'DevOps Specialist', avatar: '🚀', color: 'red' }
    ];

    // Speed slider text configuration
    const speedLabels = { 1: 'Slow (Real-time)', 2: 'Normal', 3: 'Fast' };
    const stepDelays = { 1: 5000, 2: 2500, 3: 800 };

    elements.agentSpeed.addEventListener('input', (e) => {
        currentSpeed = parseInt(e.target.value);
        elements.speedVal.textContent = speedLabels[currentSpeed];
    });

    // Console logging helper
    function logToConsole(sender, message, type = 'agent') {
        const line = document.createElement('div');
        line.className = `console-line ${type}-line`;
        const timestamp = new Date().toLocaleTimeString();
        
        if (sender) {
            line.innerHTML = `<span class="text-muted">[${timestamp}]</span> <strong style="color: var(--accent-${getAgentColor(sender)})">${sender}:</strong> ${message}`;
        } else {
            line.innerHTML = `<span class="text-muted">[${timestamp}]</span> ${message}`;
        }
        
        elements.consoleStream.appendChild(line);
        elements.consoleStream.scrollTop = elements.consoleStream.scrollHeight;
    }

    function getAgentColor(name) {
        const agent = agents.find(a => a.name === name);
        return agent ? agent.color : 'indigo';
    }

    // Chat handling helper
    function addChatMessage(sender, text, isUser = false) {
        const message = document.createElement('div');
        message.className = `chat-message ${isUser ? 'chat-user' : 'chat-agent'}`;
        
        message.innerHTML = `
            <div class="message-sender">${sender}</div>
            <div class="message-text">${text}</div>
        `;
        
        elements.chatMessages.appendChild(message);
        elements.chatMessages.scrollTop = elements.chatMessages.scrollHeight;
    }

    // Switch Tabs
    elements.workspaceTabs.addEventListener('click', (e) => {
        const button = e.target.closest('.tab-btn');
        if (!button) return;

        // Remove active class from all tabs
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));

        // Set active class
        button.classList.add('active');
        const tabId = button.getAttribute('data-tab');
        document.getElementById(tabId).classList.add('active');
        activeTab = tabId;

        // If switching to market tab and data is generated, update chart resizing
        if (tabId === 'tab-market' && chartInstance) {
            chartInstance.resize();
        }
    });

    // Clear console logs
    elements.btnClearConsole.addEventListener('click', () => {
        elements.consoleStream.innerHTML = '';
        logToConsole('System', 'Console logs cleared.', 'system');
    });

    // Copy code button
    elements.btnCopyCode.addEventListener('click', () => {
        const codeText = elements.codeDisplay.innerText;
        navigator.clipboard.writeText(codeText).then(() => {
            elements.btnCopyCode.innerHTML = '<i data-lucide="check" class="text-emerald"></i>';
            lucide.createIcons();
            setTimeout(() => {
                elements.btnCopyCode.innerHTML = '<i data-lucide="copy"></i>';
                lucide.createIcons();
            }, 2000);
        });
    });

    // Main trigger click
    elements.btnLaunch.addEventListener('click', () => {
        if (isRunning) return;
        startSimulation();
    });

    elements.btnReset.addEventListener('click', () => {
        resetSimulation();
    });

    // Send chat message
    elements.btnSendChat.addEventListener('click', handleUserChat);
    elements.chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleUserChat();
    });

    // -------------------------------------------------------------
    // Core Simulation Logic
    // -------------------------------------------------------------
    
    function startSimulation() {
        isRunning = true;
        currentStage = 1;
        elements.btnLaunch.disabled = true;
        elements.startupIdea.disabled = true;
        elements.techStack.disabled = true;
        elements.targetPlatform.disabled = true;

        elements.engineDot.className = 'pulse-dot running';
        elements.engineStatusText.textContent = 'Engine: Orchestrating Run';
        
        // Generate dataset based on idea pitch
        const pitchText = elements.startupIdea.value;
        const selectedStack = elements.techStack.options[elements.techStack.selectedIndex].text;
        const selectedPlatform = elements.targetPlatform.options[elements.targetPlatform.selectedIndex].text;
        generatedData = generateStartupData(pitchText, selectedStack, selectedPlatform);

        runNextStage();
    }

    function runNextStage() {
        if (currentStage > 8) {
            completeSimulation();
            return;
        }

        elements.activeStageLabel.textContent = `Stage ${currentStage}/8`;
        updatePipelineCanvas(currentStage);
        
        const agent = agents[currentStage - 1];
        setAgentActive(agent.id);

        // Execute stage-specific logic
        executeStageLogic(currentStage);

        const delay = stepDelays[currentSpeed];
        stepTimer = setTimeout(() => {
            setAgentCompleted(agent.id);
            currentStage++;
            runNextStage();
        }, delay);
    }

    function updatePipelineCanvas(stage) {
        // Line progress
        const percent = ((stage - 1) / 7) * 100;
        elements.pipelineProgressLine.style.width = `${percent}%`;

        // Nodes styling
        for (let i = 1; i <= 8; i++) {
            const node = document.getElementById(`node-${i}`);
            if (i < stage) {
                node.className = 'pipeline-node completed-node';
            } else if (i === stage) {
                node.className = 'pipeline-node active-node';
            } else {
                node.className = 'pipeline-node';
            }
        }
    }

    function setAgentActive(agentId) {
        agents.forEach(a => {
            const card = document.getElementById(`agent-${a.id}`);
            const status = card.querySelector('.agent-status');
            if (a.id === agentId) {
                card.classList.add('working-agent');
                status.className = 'agent-status status-working';
                status.textContent = 'Active';
            } else {
                card.classList.remove('working-agent');
            }
        });
    }

    function setAgentCompleted(agentId) {
        const card = document.getElementById(`agent-${agentId}`);
        const status = card.querySelector('.agent-status');
        status.className = 'agent-status status-done';
        status.textContent = 'Completed';
    }

    function executeStageLogic(stage) {
        const pitchText = elements.startupIdea.value;
        const delay = stepDelays[currentSpeed];

        switch(stage) {
            case 1: // Market Research
                logToConsole('Sybilla', `Initializing market crawl for: "${pitchText}"`, 'agent');
                setTimeout(() => {
                    logToConsole('Sybilla', `Identified key target demographic: ${generatedData.market.targetAudience}`, 'agent');
                    logToConsole('Sybilla', `Found competitor landscape: ${generatedData.market.competitors.join(', ')}`, 'agent');
                    logToConsole('Sybilla', `Calculating TAM based on market size parameters...`, 'agent-thought');
                }, delay * 0.3);
                
                // Unlock and update tab contents early for visual engagement
                revealMarketTab();
                break;
                
            case 2: // Business Planner
                logToConsole('Vance', `Drafting executive strategy and Lean Canvas...`, 'agent');
                setTimeout(() => {
                    logToConsole('Vance', `Defined Core Value Proposition: "${generatedData.business.valueProp}"`, 'agent');
                    logToConsole('Vance', `Monetization Strategy: ${generatedData.business.monetization}`, 'agent-thought');
                }, delay * 0.3);
                break;
                
            case 3: // Financial Analyst
                logToConsole('Finley', `Constructing financial sheets and subscription models...`, 'agent');
                setTimeout(() => {
                    logToConsole('Finley', `Estimated Initial Startup Capital: ${generatedData.financials.startupCosts}`, 'agent');
                    logToConsole('Finley', `Revenue Forecast: Year 1 ARR projected at ${generatedData.financials.arrProjection}`, 'agent');
                    logToConsole('Finley', `Plotting break-even trajectory over next 6 months.`, 'agent-thought');
                    // Draw chart
                    initFinancialChart();
                }, delay * 0.3);
                break;
                
            case 4: // Branding Specialist
                logToConsole('Aura', `Generating brand identity, color tokens, and asset names...`, 'agent');
                setTimeout(() => {
                    logToConsole('Aura', `Recommended Naming: "${generatedData.branding.primaryName}" or "${generatedData.branding.altName}"`, 'agent');
                    logToConsole('Aura', `Tagline: "${generatedData.branding.tagline}"`, 'agent');
                    logToConsole('Aura', `Color System loaded successfully with primary accent ${generatedData.branding.colors[0].hex}`, 'agent-thought');
                    revealBrandingTab();
                }, delay * 0.3);
                break;
                
            case 5: // Software Architect
                logToConsole('Aria', `Designing schema model layers and API interfaces...`, 'agent');
                setTimeout(() => {
                    logToConsole('Aria', `Configured data tables: ${Object.keys(generatedData.architecture.databaseSchema).join(', ')}`, 'agent');
                    logToConsole('Aria', `Exposing system REST routing protocols.`, 'agent-thought');
                    revealArchitectureTab();
                }, delay * 0.3);
                break;
                
            case 6: // Software Engineer
                logToConsole('Devin', `Synthesizing codebase. Writing controllers, frontend interfaces, and server code...`, 'agent');
                setTimeout(() => {
                    logToConsole('Devin', `Wrote server configurations and dynamic routes.`, 'agent');
                    logToConsole('Devin', `Frontend component hierarchy generated.`, 'agent-thought');
                    revealCodeTab();
                }, delay * 0.3);
                break;
                
            case 7: // QA & Doc Engineer
                logToConsole('Quinn', `Spawning testing suite. Validating endpoints and writing integration fixtures...`, 'agent');
                setTimeout(() => {
                    logToConsole('Quinn', `All mock tests passed: 12 tests passed, 0 failed.`, 'success');
                    logToConsole('Quinn', `Synthesized interactive README documentation.`, 'agent-thought');
                    addTestFilesToCodeWorkspace();
                }, delay * 0.3);
                break;
                
            case 8: // DevOps Specialist
                logToConsole('Pierce', `Packaging application containers and cloud infrastructure charts...`, 'agent');
                setTimeout(() => {
                    logToConsole('Pierce', `Generated Dockerfile and docker-compose configurations.`, 'agent');
                    logToConsole('Pierce', `Configured GitHub Actions deployment workflow for AWS EC2/Vercel.`, 'agent-thought');
                    addDevopsFilesToCodeWorkspace();
                }, delay * 0.3);
                break;
        }

        // Increment total engine progress bar
        const progressPercentage = (stage / 8) * 100;
        elements.engineProgress.style.width = `${progressPercentage}%`;
    }

    function completeSimulation() {
        isRunning = false;
        elements.btnLaunch.disabled = false;
        elements.btnLaunch.innerHTML = '<i data-lucide="play" class="btn-icon"></i><span>Launch Agentic Run</span>';
        elements.engineDot.className = 'pulse-dot success';
        elements.engineStatusText.textContent = 'Engine: Generation Finished';
        
        elements.btnDownloadBundle.classList.remove('disabled');
        elements.btnDownloadBundle.removeAttribute('disabled');

        logToConsole(null, '🎉 All agent nodes have completed work! Your full starter deliverables and code repository are ready in the tabs below.', 'success');
        
        // Copilot summary message
        addChatMessage('💡 Director Agent', `We have successfully generated the foundation for **${generatedData.branding.primaryName}**! Here is what we created:
        1. **Market Analysis** with estimated TAM and competitive matrix.
        2. **Lean Canvas Business Spec** and monetization tiers.
        3. **Financial Projections Chart** demonstrating a 6-month breakeven.
        4. **Branding Assets** including a professional color swatch card and brand name selection.
        5. **Software Architecture Spec** mapping standard SQL schemas and API controller endpoints.
        6. **Code Workspace Repository** with functional frontend, backend server, automated tests, and Docker deployment setups.
        
        You can inspect the generated files inside the **Code Workspace** tab and click **Download Package** to download the bundle! How should we tweak the parameters?`);

        // Refresh icons
        lucide.createIcons();
    }

    function resetSimulation() {
        clearTimeout(stepTimer);
        isRunning = false;
        currentStage = 0;
        elements.btnLaunch.disabled = false;
        elements.startupIdea.disabled = false;
        elements.techStack.disabled = false;
        elements.targetPlatform.disabled = false;
        elements.activeStageLabel.textContent = 'Stage 0/8';
        elements.engineDot.className = 'pulse-dot idle';
        elements.engineStatusText.textContent = 'Engine: Idle';
        elements.engineProgress.style.width = '0%';
        elements.pipelineProgressLine.style.width = '0%';

        // Reset Pipeline Nodes
        for (let i = 1; i <= 8; i++) {
            document.getElementById(`node-${i}`).className = i === 1 ? 'pipeline-node active-node' : 'pipeline-node';
        }

        // Reset Agents status
        agents.forEach(a => {
            const card = document.getElementById(`agent-${a.id}`);
            const status = card.querySelector('.agent-status');
            card.classList.remove('working-agent');
            status.className = 'agent-status status-idle';
            status.textContent = 'Idle';
        });

        // Hide contents & show placeholders
        elements.marketPlaceholder.classList.remove('hidden');
        elements.marketContent.classList.add('hidden');
        elements.brandingPlaceholder.classList.remove('hidden');
        elements.brandingContent.classList.add('hidden');
        elements.architecturePlaceholder.classList.remove('hidden');
        elements.architectureContent.classList.add('hidden');
        elements.codePlaceholder.classList.remove('hidden');
        elements.ideWorkspace.classList.add('hidden');

        elements.btnDownloadBundle.classList.add('disabled');
        elements.btnDownloadBundle.setAttribute('disabled', 'true');

        // Reset Console
        elements.consoleStream.innerHTML = '';
        logToConsole('System', 'StartupForgeAI Orchestrator initialized. Enter a startup pitch and click "Launch Agentic Run" to begin generation.', 'system');

        // Reset Chart
        if (chartInstance) {
            chartInstance.destroy();
            chartInstance = null;
        }

        generatedData = null;
    }

    // -------------------------------------------------------------
    // Dynamic Tab Population Logic
    // -------------------------------------------------------------

    function revealMarketTab() {
        elements.marketPlaceholder.classList.add('hidden');
        elements.marketContent.classList.remove('hidden');
        
        elements.marketTam.textContent = generatedData.market.tam;
        elements.marketDensity.textContent = generatedData.market.competitorDensity;
        elements.marketBreakeven.textContent = generatedData.market.breakevenMonth;

        elements.marketMarkdown.innerHTML = `
            <h2>Market Competitors & Strategies</h2>
            <p><strong>Primary Competitors:</strong> ${generatedData.market.competitors.join(', ')}</p>
            <p><strong>Differentiator:</strong> ${generatedData.market.differentiator}</p>
            
            <h3>Target Audience Demographics</h3>
            <ul>
                ${generatedData.market.demographics.map(d => `<li>${d}</li>`).join('')}
            </ul>

            <h3>Core Business Objectives</h3>
            <p>${generatedData.business.leanCanvasText}</p>
        `;
    }

    function initFinancialChart() {
        const ctx = document.getElementById('financialChart').getContext('2d');
        
        if (chartInstance) {
            chartInstance.destroy();
        }

        chartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Month 1', 'Month 2', 'Month 3', 'Month 4', 'Month 5', 'Month 6'],
                datasets: [
                    {
                        label: 'Estimated Operating Costs ($)',
                        data: generatedData.financials.costsHistory,
                        borderColor: '#ec4899',
                        backgroundColor: 'rgba(236, 72, 153, 0.1)',
                        borderWidth: 2,
                        tension: 0.3,
                        fill: true
                    },
                    {
                        label: 'Projected Gross Revenue ($)',
                        data: generatedData.financials.revenueHistory,
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        borderWidth: 2,
                        tension: 0.3,
                        fill: true
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#9ca3af',
                            font: { family: 'Outfit' }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { color: '#9ca3af' }
                    },
                    y: {
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { color: '#9ca3af' }
                    }
                }
            }
        });
    }

    function revealBrandingTab() {
        elements.brandingPlaceholder.classList.add('hidden');
        elements.brandingContent.classList.remove('hidden');

        // Populate names
        elements.brandNames.innerHTML = `
            <div class="brand-item">
                <div class="brand-title">${generatedData.branding.primaryName} (Primary)</div>
                <div class="brand-tagline">${generatedData.branding.tagline}</div>
            </div>
            <div class="brand-item" style="border-left-color: var(--accent-violet)">
                <div class="brand-title">${generatedData.branding.altName} (Alternative)</div>
                <div class="brand-tagline">${generatedData.branding.altTagline}</div>
            </div>
        `;

        // Populate color swatches
        elements.brandSwatches.innerHTML = generatedData.branding.colors.map(c => `
            <div class="swatch-item">
                <div class="color-block" style="background-color: ${c.hex}"></div>
                <span class="color-hex">${c.hex}</span>
                <span style="font-size: 10px; color: var(--text-muted)">${c.name}</span>
            </div>
        `).join('');

        // Typography
        elements.brandTypography.innerHTML = `
            <p style="font-size:11px; text-transform:uppercase; color:var(--text-muted); margin-bottom:4px">Visual Typography</p>
            <div style="font-family: ${generatedData.branding.typography.header}; font-size: 18px; font-weight: bold; color: var(--text-primary)">
                Header: ${generatedData.branding.typography.header} (Outfit / Space Grotesk Style)
            </div>
            <div style="font-family: ${generatedData.branding.typography.body}; font-size: 14px; color: var(--text-secondary); margin-top: 4px;">
                Body font: ${generatedData.branding.typography.body} (Inter)
            </div>
        `;

        elements.brandingMarkdown.innerHTML = `
            <h3>Content Strategy & Taglines</h3>
            <p><strong>Core Brand Message:</strong> ${generatedData.branding.brandMessage}</p>
            <p><strong>Elevator Pitch Statement:</strong> ${generatedData.branding.pitch}</p>
            
            <h3>Proposed Marketing Campaign Copy</h3>
            <blockquote style="border-left: 3px solid var(--accent-pink); padding-left: 16px; margin: 16px 0; font-style: italic; color: var(--text-secondary)">
                "${generatedData.branding.marketingCampaign}"
            </blockquote>
        `;
    }

    function revealArchitectureTab() {
        elements.architecturePlaceholder.classList.add('hidden');
        elements.architectureContent.classList.remove('hidden');

        // Populate database tables
        let tableHtml = '';
        for (const [tableName, cols] of Object.entries(generatedData.architecture.databaseSchema)) {
            tableHtml += `
                <div class="db-table-item">
                    <div class="db-table-header">${tableName}</div>
                    <div class="db-table-rows">
                        ${cols.map(c => `<div><strong>${c.name}</strong>: <span style="color:var(--text-muted)">${c.type}</span> ${c.key ? '<span style="color:var(--accent-amber)">[PK]</span>' : ''}</div>`).join('')}
                    </div>
                </div>
            `;
        }
        elements.dbTables.innerHTML = tableHtml;

        // Populate API routes
        elements.apiEndpoints.innerHTML = generatedData.architecture.apiMap.map(route => `
            <div class="api-route-item">
                <span class="api-method method-${route.method.toLowerCase()}">${route.method}</span>
                <span style="font-weight: 500">${route.path}</span>
                <span style="color:var(--text-muted); margin-left:auto">${route.desc}</span>
            </div>
        `).join('');

        elements.architectureMarkdown.innerHTML = `
            <h3>Infrastructure & Platform Topology</h3>
            <p><strong>Deployment Platform:</strong> Containerized Docker containers deployed on ${generatedData.architecture.deploymentType}.</p>
            <p><strong>Database System:</strong> Engine maps to a robust ${generatedData.architecture.databaseEngine} instance managed with connection pools.</p>
            <p><strong>System Differentiators:</strong> Integrated local caching services using Redis protocols, JWT-secured endpoint handshakes, and CORS headers ready for standard cross-origin frontend client consumption.</p>
        `;
    }

    function revealCodeTab() {
        elements.codePlaceholder.classList.add('hidden');
        elements.ideWorkspace.classList.remove('hidden');

        // Populate file tree
        elements.fileExplorerTree.innerHTML = '';
        const files = Object.keys(generatedData.codebase);
        files.forEach((filepath, idx) => {
            const li = document.createElement('li');
            li.className = `file-item ${idx === 0 ? 'active' : ''}`;
            li.setAttribute('data-file', filepath);
            
            let icon = 'file-code';
            if (filepath.endsWith('.json')) icon = 'braces';
            if (filepath.endsWith('.md')) icon = 'file-text';
            if (filepath.startsWith('docker')) icon = 'container';

            li.innerHTML = `
                <i data-lucide="${icon}" class="file-icon"></i>
                <span>${filepath.split('/').pop()}</span>
            `;
            
            li.addEventListener('click', (e) => {
                document.querySelectorAll('.file-item').forEach(el => el.classList.remove('active'));
                li.classList.add('active');
                displayCodeFile(filepath);
            });

            elements.fileExplorerTree.appendChild(li);
        });

        // Initialize display with the first file
        if (files.length > 0) {
            displayCodeFile(files[0]);
        }
        
        lucide.createIcons();
    }

    function displayCodeFile(filepath) {
        selectedFile = filepath;
        elements.currentFilename.textContent = filepath;
        
        let code = generatedData.codebase[filepath];
        elements.codeDisplay.textContent = code;
    }

    function addTestFilesToCodeWorkspace() {
        if (!generatedData) return;
        
        const testFilename = generatedData.techStackSlug === 'python' ? 'tests/test_api.py' : 'tests/server.test.js';
        
        generatedData.codebase[testFilename] = generatedData.additionalFiles.tests;
        generatedData.codebase['README.md'] += `\n\n## Testing\nRun the test suite using:\n\`\`\`bash\n${generatedData.techStackSlug === 'python' ? 'pytest' : 'npm run test'}\n\`\`\``;
        
        // If the code tab is currently active/rendered, refresh it
        if (elements.codePlaceholder.classList.contains('hidden')) {
            revealCodeTab();
        }
    }

    function addDevopsFilesToCodeWorkspace() {
        if (!generatedData) return;

        generatedData.codebase['Dockerfile'] = generatedData.additionalFiles.dockerfile;
        generatedData.codebase['docker-compose.yml'] = generatedData.additionalFiles.dockerCompose;
        generatedData.codebase['.github/workflows/deploy.yml'] = generatedData.additionalFiles.githubActions;

        // Refresh Explorer
        if (elements.codePlaceholder.classList.contains('hidden')) {
            revealCodeTab();
        }
    }

    // -------------------------------------------------------------
    // Copilot Chat Interaction
    // -------------------------------------------------------------

    function handleUserChat() {
        const text = elements.chatInput.value.trim();
        if (!text) return;

        // User message
        addChatMessage('You', text, true);
        elements.chatInput.value = '';

        // Response logic
        setTimeout(() => {
            let replyText = "";
            const lowerText = text.toLowerCase();

            if (lowerText.includes('auth') || lowerText.includes('login') || lowerText.includes('security')) {
                replyText = `Understood. Software engineer Devin and Architect Aria are injecting authentication support. We are setting up JWT verification middlewares and creating a \`users\` model table in our schema database. You can review these updates in the **Architecture Spec** and code routes in the **Code Workspace** shortly!`;
                // Inject columns and routes dynamically
                if (generatedData) {
                    injectAuthenticationIntoMock();
                }
            } else if (lowerText.includes('database') || lowerText.includes('postgres') || lowerText.includes('mongodb') || lowerText.includes('mysql')) {
                const dbName = lowerText.includes('mongo') ? 'MongoDB' : lowerText.includes('mysql') ? 'MySQL' : 'PostgreSQL';
                replyText = `Switching database provider to **${dbName}**. Aria is re-mapping column indices and schema files. Devin has modified the backend setup in \`server.js\` or \`main.py\` to use the official ${dbName} clients. Check the code tabs!`;
                if (generatedData) {
                    generatedData.architecture.databaseEngine = dbName;
                    revealArchitectureTab();
                }
            } else if (lowerText.includes('payment') || lowerText.includes('stripe') || lowerText.includes('monetization')) {
                replyText = `Integrating Stripe processing hooks. Devin has created a webhook listener endpoint (\`/api/payments/webhook\`) and integrated stripe NPM SDK logic to process orders or user plans seamlessly.`;
                if (generatedData) {
                    injectStripeIntoMock();
                }
            } else {
                replyText = `Orchestrating agents to address your adjustment: "${text}". I have directed Vance (Strategy) to align our branding guides, and Devin (Software) to ensure frontend templates and api routers reflect this setup. Let me know if you would like me to rewrite backend templates or add specialized dependencies!`;
            }

            addChatMessage('💡 Director Agent', replyText);
        }, 1000);
    }

    function injectAuthenticationIntoMock() {
        // Add users schema
        generatedData.architecture.databaseSchema['users'] = [
            { name: 'id', type: 'UUID', key: true },
            { name: 'email', type: 'VARCHAR(255)' },
            { name: 'password_hash', type: 'VARCHAR(255)' },
            { name: 'created_at', type: 'TIMESTAMP' }
        ];

        // Add login endpoint
        generatedData.architecture.apiMap.unshift(
            { method: 'POST', path: '/api/auth/register', desc: 'Register a new account' },
            { method: 'POST', path: '/api/auth/login', desc: 'Secure user login session' }
        );

        // Update code workspace server file
        const serverFile = Object.keys(generatedData.codebase).find(f => f.includes('server') || f.includes('main.py'));
        if (serverFile) {
            generatedData.codebase[serverFile] = `// Authentication Layer Injected \nconst bcrypt = require('bcryptjs');\nconst jwt = require('jsonwebtoken');\n\n` + generatedData.codebase[serverFile];
        }

        revealArchitectureTab();
        revealCodeTab();
        logToConsole('Aria', 'Users table schema added to DB specifications.', 'agent-thought');
        logToConsole('Devin', 'Auth controllers, bcrypt password hashes, and JWT router middleware appended.', 'agent-thought');
    }

    function injectStripeIntoMock() {
        generatedData.architecture.apiMap.push(
            { method: 'POST', path: '/api/checkout/session', desc: 'Create checkout payment session' },
            { method: 'POST', path: '/api/payments/webhook', desc: 'Listen to Stripe events' }
        );

        const serverFile = Object.keys(generatedData.codebase).find(f => f.includes('server') || f.includes('main.py'));
        if (serverFile) {
            generatedData.codebase[serverFile] += `\n\n// Stripe Checkout Webhook Listener\napp.post('/api/payments/webhook', express.raw({type: 'application/json'}), (req, res) => {\n  console.log('Stripe Webhook event received');\n  res.json({received: true});\n});`;
        }

        revealArchitectureTab();
        revealCodeTab();
        logToConsole('Devin', 'Stripe payment SDK configuration routes added.', 'agent-thought');
    }

    // -------------------------------------------------------------
    // ZIP Bundle Exporter / Downloader
    // -------------------------------------------------------------
    
    elements.btnDownloadBundle.addEventListener('click', () => {
        if (!generatedData) return;

        // Package all code files into a single structured text layout file
        let downloadText = `========================================================\n`;
        downloadText += `   STARTUPFORGEAI GENERATED STARTER PACKAGE\n`;
        downloadText += `   Project Name: ${generatedData.branding.primaryName}\n`;
        downloadText += `   Tagline: ${generatedData.branding.tagline}\n`;
        downloadText += `   Generated At: ${new Date().toLocaleString()}\n`;
        downloadText += `========================================================\n\n`;

        downloadText += `## MARKET BRIEF ##\n`;
        downloadText += `Target Market size TAM: ${generatedData.market.tam}\n`;
        downloadText += `Differentiator: ${generatedData.market.differentiator}\n\n`;

        downloadText += `## BRANDING PALETTE ##\n`;
        generatedData.branding.colors.forEach(c => {
            downloadText += `- ${c.name}: ${c.hex}\n`;
        });
        downloadText += `Typography: ${generatedData.branding.typography.header} & ${generatedData.branding.typography.body}\n\n`;

        downloadText += `## SYSTEM ARCHITECTURE ##\n`;
        downloadText += `Engine: ${generatedData.architecture.databaseEngine}\n`;
        downloadText += `Tables schema details:\n`;
        for (const [table, columns] of Object.entries(generatedData.architecture.databaseSchema)) {
            downloadText += `Table: ${table}\n`;
            columns.forEach(c => {
                downloadText += `  - ${c.name} (${c.type}) ${c.key ? '[PRIMARY KEY]' : ''}\n`;
            });
        }
        downloadText += `\n========================================================\n`;
        downloadText += `   CODEBASE REPOSITORY\n`;
        downloadText += `========================================================\n\n`;

        for (const [filepath, content] of Object.entries(generatedData.codebase)) {
            downloadText += `\n/// FILE: ${filepath} ///\n`;
            downloadText += `--------------------------------------------------------\n`;
            downloadText += content;
            downloadText += `\n--------------------------------------------------------\n`;
        }

        // Trigger text download in user browser
        const blob = new Blob([downloadText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${generatedData.branding.primaryName.toLowerCase().replace(/\s+/g, '-')}-bundle.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    // -------------------------------------------------------------
    // Mock Data Generator Library
    // -------------------------------------------------------------
    
    function generateStartupData(pitch, techStack, platform) {
        const lowerPitch = pitch.toLowerCase();
        
        // Slug of tech stack choice
        const stackSlug = techStack.includes('FastAPI') ? 'python' : 'javascript';
        
        // Define standard starter templates
        let details = {
            market: {
                tam: "$4.2 Billion",
                competitorDensity: "Medium",
                breakevenMonth: "Month 5",
                competitors: ["Instacart", "Blue Apron", "Farmstand"],
                differentiator: "Sub-30 minute farm-to-table delivery guarantees using decentralized local distribution hubs.",
                targetAudience: "Urban professionals & health-conscious families who value food quality over cheapest pricing.",
                demographics: [
                    "Millennials & Gen-Z urban residents (Ages 25-45)",
                    "Suburban households requesting organic food shares",
                    "Eco-conscious chefs cooking with local ingredients"
                ]
            },
            business: {
                valueProp: "Direct, ultra-fresh organic grocery channels bypassing traditional warehousing markup.",
                monetization: "Subscription-based CSA boxes + 15% transactional margin on individual farm store deliveries.",
                leanCanvasText: "We address the food delivery market's reliance on cold warehouses by connecting direct family farmers with route couriers, optimizing logistics software to guarantee food travels less than 40 miles from harvest to delivery."
            },
            financials: {
                startupCosts: "$25,000",
                arrProjection: "$850,000",
                costsHistory: [4000, 5200, 6000, 5800, 5000, 4800],
                revenueHistory: [500, 1800, 3400, 5200, 6800, 9200]
            },
            branding: {
                primaryName: "FarmFeast",
                altName: "HarvestDrop",
                tagline: "Farm fresh. Delivered fast.",
                altTagline: "Ecosystem on a dinner table.",
                colors: [
                    { name: "Forest Green", hex: "#10b981" },
                    { name: "Wheat Amber", hex: "#f59e0b" },
                    { name: "Soft Charcoal", hex: "#1f2937" }
                ],
                typography: {
                    header: "Outfit, sans-serif",
                    body: "Inter, sans-serif"
                },
                brandMessage: "Bringing local farming livelihoods directly inside modern high-rise communities.",
                pitch: "A food tech platform providing subscription produce boxes harvested locally that arrive within hours of ordering.",
                marketingCampaign: "Taste vegetables harvested this morning. Skip supermarket chains and support your community growers today."
            },
            architecture: {
                databaseEngine: "PostgreSQL",
                deploymentType: "Dockerized App / Vercel Web Portal",
                databaseSchema: {
                    "farms": [
                        { name: "id", type: "UUID", key: true },
                        { name: "name", type: "VARCHAR(100)" },
                        { name: "location", type: "VARCHAR(255)" }
                    ],
                    "products": [
                        { name: "id", type: "UUID", key: true },
                        { name: "farm_id", type: "UUID" },
                        { name: "title", type: "VARCHAR(150)" },
                        { name: "price", type: "NUMERIC(10,2)" }
                    ],
                    "orders": [
                        { name: "id", type: "UUID", key: true },
                        { name: "user_email", type: "VARCHAR(100)" },
                        { name: "total_price", type: "NUMERIC(10,2)" },
                        { name: "status", type: "VARCHAR(20)" }
                    ]
                },
                apiMap: [
                    { method: "GET", path: "/api/farms", desc: "List local agricultural providers" },
                    { method: "GET", path: "/api/products", desc: "Browse fresh organic inventory" },
                    { method: "POST", path: "/api/orders", desc: "Submit customer grocery checkout cart" }
                ]
            },
            codebase: {},
            additionalFiles: {}
        };

        // If the user entered scheduling words
        if (lowerPitch.includes('calendar') || lowerPitch.includes('schedule') || lowerPitch.includes('time') || lowerPitch.includes('meeting')) {
            details.market.tam = "$1.8 Billion";
            details.market.competitorDensity = "High";
            details.market.breakevenMonth = "Month 4";
            details.market.competitors = ["Calendly", "Reclaim.ai", "Google Calendar"];
            details.market.differentiator = "Predictive machine-learning scheduler that parses group bio-rhythms and timezone history to suggest friction-free meetings.";
            details.market.targetAudience = "Remote tech startups and scaling consulting operations managing global client lists.";
            details.market.demographics = [
                "Software project managers running standups",
                "Executive assistants handling CEO schedulers",
                "Freelancers coordinating multiple timezones"
            ];
            details.business.valueProp = "AI automation saving 4 hours per team-member weekly by optimizing slot handshakes.";
            details.business.monetization = "$8/seat monthly subscription model for Pro; enterprise integrations custom priced.";
            details.business.leanCanvasText = "Traditional schedulers require manual availability configuration. Our engine analyzes historical email patterns and calendar events to predict when users prefer working vs. meeting.";
            
            details.financials.startupCosts = "$12,000";
            details.financials.arrProjection = "$1,200,000";
            details.financials.costsHistory = [2000, 2500, 3100, 3000, 2800, 2700];
            details.financials.revenueHistory = [1000, 2800, 4800, 7200, 11000, 15500];

            details.branding.primaryName = "ChronosAI";
            details.branding.altName = "SmartMeet";
            details.branding.tagline = "Frictionless schedulers. Smart workspaces.";
            details.branding.altTagline = "Own your schedule.";
            details.branding.colors = [
                { name: "Indigo Blue", hex: "#6366f1" },
                { name: "Neon Violet", hex: "#8b5cf6" },
                { name: "Deep Charcoal", hex: "#0f172a" }
            ];
            details.branding.brandMessage = "Taking scheduling links away and using predictive calendars instead.";
            details.branding.pitch = "AI-powered scheduling co-pilot that scans availability preferences, priorities, and calendars to find optimal dates.";
            details.branding.marketingCampaign = "Stop asking 'What time works for you?'. Let ChronosAI find your perfect team slot instantly.";

            details.architecture.databaseSchema = {
                "users": [
                    { name: "id", type: "UUID", key: true },
                    { name: "name", type: "VARCHAR(100)" },
                    { name: "timezone", type: "VARCHAR(50)" }
                ],
                "events": [
                    { name: "id", type: "UUID", key: true },
                    { name: "organizer_id", type: "UUID" },
                    { name: "title", type: "VARCHAR(150)" },
                    { name: "duration_minutes", type: "INTEGER" }
                ],
                "availabilities": [
                    { name: "id", type: "UUID", key: true },
                    { name: "user_id", type: "UUID" },
                    { name: "preferred_hours", type: "JSONB" }
                ]
            };
            details.architecture.apiMap = [
                { method: "GET", path: "/api/users/profile", desc: "Retrieve active user calendars" },
                { method: "POST", path: "/api/events/suggest", desc: "Query optimal slot recommendations" },
                { method: "POST", path: "/api/events/confirm", desc: "Write events to integration providers" }
            ];
        } 
        // Generically capture dynamic ideas (e.g. Pet app, Fitness, Finance)
        else if (!lowerPitch.includes('food') && !lowerPitch.includes('farm') && !lowerPitch.includes('delivery')) {
            // Dynamic name creator
            const words = pitch.split(' ').filter(w => w.length > 3);
            const keyword = words.length > 0 ? words[0].charAt(0).toUpperCase() + words[0].slice(1).replace(/[^a-zA-Z]/g, "") : "Launch";
            
            details.branding.primaryName = `${keyword}ify`;
            details.branding.altName = `${keyword}Flow`;
            details.branding.tagline = `Smart automation for ${pitch.toLowerCase()}.`;
            details.branding.altTagline = `The modern platform for your idea.`;
            details.market.tam = "$1.2 Billion";
            details.market.competitorDensity = "Low";
            details.market.competitors = [`Legacy ${keyword} Apps`, "Manual Spreadsheets"];
            details.market.differentiator = `Applying specialized Agentic workflows to automate the manual stages of ${pitch.toLowerCase()}.`;
            details.market.targetAudience = `Tech-driven users looking to streamline ${pitch.toLowerCase()}.`;
            
            details.architecture.databaseSchema = {
                "accounts": [
                    { name: "id", type: "UUID", key: true },
                    { name: "created_at", type: "TIMESTAMP" }
                ],
                "features": [
                    { name: "id", type: "UUID", key: true },
                    { name: "description", type: "TEXT" }
                ]
            };
        }

        // Build mock code files depending on JavaScript vs Python selection
        details.techStackSlug = stackSlug;
        if (stackSlug === 'python') {
            details.codebase['app/main.py'] = `from fastapi import FastAPI, Depends, HTTPException\nfrom pydantic import BaseModel\nfrom typing import List\nimport uvicorn\n\napp = FastAPI(title="${details.branding.primaryName} API", version="1.0.0")\n\nclass PitchRequest(BaseModel):\n    idea: str\n\n@app.get("/")\ndef read_root():\n    return {"platform": "${details.branding.primaryName}", "status": "operational"}\n\n@app.post("/api/core/process")\ndef process_feature(payload: PitchRequest):\n    if not payload.idea:\n        raise HTTPException(status_code=400, detail="Empty payload text")\n    return {\n        "success": True,\n        "message": f"Processed item details for: '{payload.idea}'"\n    }\n\nif __name__ == "__main__":\n    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)`;

            details.codebase['app/config.py'] = `import os\nfrom pydantic_settings import BaseSettings\n\nclass Settings(BaseSettings):\n    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://user:pass@localhost:5432/${details.branding.primaryName.toLowerCase()}")\n    SECRET_KEY: str = os.getenv("SECRET_KEY", "super-secret-agent-key")\n\nsettings = Settings()`;

            details.codebase['requirements.txt'] = `fastapi==0.109.0\nuvicorn==0.27.0\npydantic==2.5.3\npydantic-settings==2.1.0\npytest==7.4.4\nhttpx==0.26.0`;

            details.additionalFiles.tests = `from fastapi.testclient import TestClient\nfrom app.main import app\n\nclient = TestClient(app)\n\ndef test_read_main():\n    response = client.get("/")\n    assert response.status_code == 200\n    assert response.json() == {"platform": "${details.branding.primaryName}", "status": "operational"}\n\ndef test_process_error():\n    response = client.post("/api/core/process", json={"idea": ""})\n    assert response.status_code == 400`;

        } else { // NodeJS
            details.codebase['server.js'] = `const express = require('express');\nconst cors = require('cors');\nconst app = express();\nconst PORT = process.env.PORT || 8000;\n\napp.use(cors());\napp.use(express.json());\n\n// Base Healthcheck route\napp.get('/', (req, res) => {\n  res.json({ platform: '${details.branding.primaryName} Service', uptime: process.uptime() });\n});\n\n// REST API endpoints mapped by Aria\napp.post('/api/action', (req, res) => {\n  const { idea } = req.body;\n  if (!idea) {\n    return res.status(400).json({ error: 'Missing idea details' });\n  }\n  res.status(201).json({\n    status: 'success',\n    payload: { received: idea, timestamp: new Date() }\n  });\n});\n\napp.listen(PORT, () => {\n  console.log(\`Server executing on port \${PORT}\`);\n});`;

            details.codebase['package.json'] = `{\n  "name": "${details.branding.primaryName.toLowerCase().replace(/\s+/g, '-')}-backend",\n  "version": "1.0.0",\n  "description": "${details.branding.tagline}",\n  "main": "server.js",\n  "scripts": {\n    "start": "node server.js",\n    "dev": "nodemon server.js",\n    "test": "jest"\n  },\n  "dependencies": {\n    "express": "^4.18.2",\n    "cors": "^2.8.5"\n  },\n  "devDependencies": {\n    "jest": "^29.7.0",\n    "supertest": "^6.3.3",\n    "nodemon": "^3.0.2"\n  }\n}`;

            details.additionalFiles.tests = `const request = require('supertest');\nconst express = require('express');\n// Quick mock test app\nconst app = express();\napp.get('/', (req, res) => res.json({ platform: '${details.branding.primaryName} Service' }));\n\ndescribe('GET /', () => {\n  it('responds with json confirming service startup', async () => {\n    const response = await request(app).get('/');\n    expect(response.statusCode).toBe(200);\n    expect(response.body.platform).toContain('${details.branding.primaryName}');\n  });\n});`;
        }

        // Shared Frontend Mock File
        details.codebase['frontend/index.html'] = `<!DOCTYPE html>\n<html lang="en">\n<head>\n    <meta charset="UTF-8">\n    <title>${details.branding.primaryName} Portal</title>\n    <style>\n        body { background: ${details.branding.colors[2].hex}; color: white; font-family: sans-serif; text-align: center; padding: 50px; }\n        .card { background: rgba(255,255,255,0.05); padding: 20px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.1); display: inline-block; }\n        h1 { color: ${details.branding.colors[0].hex}; }\n    </style>\n</head>\n<body>\n    <div class="card">\n        <h1>${details.branding.primaryName}</h1>\n        <p>${details.branding.tagline}</p>\n        <button onclick="alert('Connecting to live APIs...')">Enter Console</button>\n    </div>\n</body>\n</html>`;

        details.codebase['README.md'] = `# ${details.branding.primaryName}\n\n> ${details.branding.tagline}\n\nGenerated with **StartupForgeAI**. This starter bundle contains boilerplate files for containerized deployment.\n\n## Tech Stack\n- Frontend Target: ${platform}\n- Backend Server framework: ${techStack}\n- Primary Accent Swatch: ${details.branding.colors[0].hex}\n\n## Running Locally\n1. Install resources:\n   \`\`\`bash\n   ${stackSlug === 'python' ? 'pip install -r requirements.txt' : 'npm install'}\n   \`\`\`\n2. Run backend dev server:\n   \`\`\`bash\n   ${stackSlug === 'python' ? 'python app/main.py' : 'npm run dev'}\n   \`\`\`\n`;

        // DevOps scripts template storage
        details.additionalFiles.dockerfile = `# Dockerfile\nFROM ${stackSlug === 'python' ? 'python:3.10-slim' : 'node:18-alpine'}\nWORKDIR /usr/src/app\n${stackSlug === 'python' ? 'COPY requirements.txt .\\\nRUN pip install --no-cache-dir -r requirements.txt' : 'COPY package*.json .\\\nRUN npm install'}\nCOPY . .\nEXPOSE 8000\nCMD [${stackSlug === 'python' ? '"python", "app/main.py"' : '"npm", "start"'}]`;

        details.additionalFiles.dockerCompose = `version: "3.8"\nservices:\n  web:\n    build: .\n    ports:\n      - "8000:8000"\n    environment:\n      - DATABASE_URL=postgresql://postgres:postgres@db:5432/${details.branding.primaryName.toLowerCase()}\n  db:\n    image: postgres:15-alpine\n    ports:\n      - "5432:5432"\n    environment:\n      - POSTGRES_USER=postgres\n      - POSTGRES_PASSWORD=postgres\n      - POSTGRES_DB=${details.branding.primaryName.toLowerCase()}`;

        details.additionalFiles.githubActions = `# .github/workflows/deploy.yml\nname: Containerized CI/CD\non:\n  push:\n    branches: [ main ]\njobs:\n  build-and-test:\n    runs-on: ubuntu-latest\n    steps:\n    - uses: actions/checkout@v3\n    - name: Set up environment\n      uses: actions/setup-node@v3\n      with:\n        node-version: 18\n    - run: ${stackSlug === 'python' ? 'pip install pytest && pytest' : 'npm install && npm test'}`;

        return details;
    }
});
