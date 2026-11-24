(() => {
    const storageKey = "finora-workflows-v1";
    const validTriggers = new Set([
        "invoice.created",
        "invoice.overdue",
        "invoice.paid",
        "user.invited"
    ]);
    const validActions = new Set(["notification", "follow_up"]);

    function emptyState() {
        return { workflows: [], runs: [], tasks: [], notifications: [] };
    }

    function readState() {
        const stored = window.localStorage.getItem(storageKey);
        if (!stored) return emptyState();

        let state;
        try {
            state = JSON.parse(stored);
        } catch {
            throw new Error("Os dados guardados dos workflows estão inválidos.");
        }

        if (
            !state ||
            !Array.isArray(state.workflows) ||
            !Array.isArray(state.runs) ||
            !Array.isArray(state.tasks) ||
            !Array.isArray(state.notifications)
        ) {
            throw new Error("Os dados guardados dos workflows estão incompletos.");
        }

        return state;
    }

    function writeState(state) {
        window.localStorage.setItem(storageKey, JSON.stringify(state));
    }

    function createId(prefix) {
        return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }

    function matchesCondition(workflow, event) {
        const condition = workflow.condition || { type: "all" };
        if (condition.type === "all") return true;
        if (condition.type === "amount_min") {
            return Number(event.amount) >= Number(condition.value);
        }
        if (condition.type === "status_is") {
            return String(event.status || "").toLocaleLowerCase() ===
                String(condition.value || "").toLocaleLowerCase();
        }
        if (condition.type === "role_is") {
            return String(event.role || "").toLocaleLowerCase() ===
                String(condition.value || "").toLocaleLowerCase();
        }
        return false;
    }

    function describeEvent(event) {
        return event.invoiceNumber
            ? `Factura ${event.invoiceNumber}`
            : event.clientName
                ? `Factura para ${event.clientName}`
                : event.email
                    ? `Utilizador ${event.email}`
                    : "Evento de teste";
    }

    function performActions(state, workflow, event, isTest) {
        const target = describeEvent(event);
        const performed = [];

        workflow.actions.forEach(function (action) {
            if (action === "notification") {
                state.notifications.unshift({
                    id: createId("notification"),
                    workflowId: workflow.id,
                    workflowName: workflow.name,
                    message: `${workflow.name}: ${target}`,
                    createdAt: new Date().toISOString(),
                    isTest
                });
                performed.push("notificação criada");
            } else if (action === "follow_up") {
                state.tasks.unshift({
                    id: createId("task"),
                    workflowId: workflow.id,
                    workflowName: workflow.name,
                    title: `Acompanhar ${target}`,
                    detail: event.email || event.status || "Criada pelo workflow",
                    createdAt: new Date().toISOString(),
                    completedAt: null,
                    isTest
                });
                performed.push("tarefa criada");
            }
        });

        return performed.join(" e ");
    }

    function recordRun(state, workflow, event, result, isTest) {
        const run = {
            id: createId("run"),
            workflowId: workflow.id,
            workflowName: workflow.name,
            trigger: workflow.trigger,
            occurredAt: new Date().toISOString(),
            result,
            isTest
        };
        state.runs.unshift(run);
        state.runs = state.runs.slice(0, 100);
        return run;
    }

    function saveWorkflow(values) {
        if (!values.name.trim()) throw new Error("Indique um nome para o workflow.");
        if (!validTriggers.has(values.trigger)) throw new Error("Seleccione um evento válido.");
        if (!Array.isArray(values.actions) || values.actions.length === 0) {
            throw new Error("Seleccione pelo menos uma acção.");
        }
        if (values.actions.some((action) => !validActions.has(action))) {
            throw new Error("Uma das acções seleccionadas não é válida.");
        }

        const state = readState();
        const existing = state.workflows.find((workflow) => workflow.id === values.id);
        const workflow = {
            id: existing ? existing.id : createId("workflow"),
            name: values.name.trim(),
            description: values.description.trim(),
            trigger: values.trigger,
            condition: values.condition,
            actions: [...new Set(values.actions)],
            enabled: Boolean(values.enabled),
            diagram: values.diagram || (existing && existing.diagram) || null,
            processedEvents: existing ? existing.processedEvents || [] : [],
            createdAt: existing ? existing.createdAt : new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        if (existing) {
            state.workflows[state.workflows.indexOf(existing)] = workflow;
        } else {
            state.workflows.unshift(workflow);
        }
        writeState(state);
        return workflow;
    }

    function toggleWorkflow(id) {
        const state = readState();
        const workflow = state.workflows.find((item) => item.id === id);
        if (!workflow) throw new Error("Não foi possível encontrar este workflow.");
        workflow.enabled = !workflow.enabled;
        workflow.updatedAt = new Date().toISOString();
        writeState(state);
        return workflow;
    }

    function deleteWorkflow(id) {
        const state = readState();
        const originalLength = state.workflows.length;
        state.workflows = state.workflows.filter((workflow) => workflow.id !== id);
        if (state.workflows.length === originalLength) {
            throw new Error("Não foi possível encontrar este workflow.");
        }
        writeState(state);
    }

    function execute(workflow, event, isTest) {
        const state = readState();
        const current = state.workflows.find((item) => item.id === workflow.id);
        if (!current) throw new Error("Não foi possível encontrar este workflow.");

        if (!matchesCondition(current, event)) {
            if (isTest) {
                recordRun(state, current, event, "As condições não foram cumpridas.", true);
                writeState(state);
            }
            return { matched: false };
        }

        const result = performActions(state, current, event, isTest);
        const run = recordRun(state, current, event, result, isTest);
        writeState(state);
        window.dispatchEvent(new CustomEvent("finora:workflow-run", { detail: run }));
        return { matched: true, result };
    }

    function runTest(id) {
        const state = readState();
        const workflow = state.workflows.find((item) => item.id === id);
        if (!workflow) throw new Error("Não foi possível encontrar este workflow.");

        const condition = workflow.condition || {};
        const event = {
            eventId: createId("test-event"),
            invoiceNumber: "TEST-2026-001",
            clientName: "Cliente de teste",
            email: "teste@finora.ao",
            amount: condition.type === "amount_min" ? Number(condition.value) + 1 : 50000,
            status: condition.type === "status_is" ? condition.value : "Pendente",
            role: condition.type === "role_is" ? condition.value : "Contabilista"
        };
        const result = execute(workflow, event, true);
        return result.matched ? result.result : "As condições não foram cumpridas.";
    }

    function dispatch(trigger, event) {
        if (!validTriggers.has(trigger)) return [];
        const state = readState();
        const outcomes = [];

        state.workflows.forEach(function (workflow) {
            if (!workflow.enabled || workflow.trigger !== trigger) return;
            workflow.processedEvents ||= [];
            const eventKey = `${trigger}:${event.eventId || event.id || event.invoiceNumber || event.email}`;
            if (workflow.processedEvents.includes(eventKey)) return;
            workflow.processedEvents.push(eventKey);
            workflow.processedEvents = workflow.processedEvents.slice(-500);

            if (!matchesCondition(workflow, event)) return;

            const result = performActions(state, workflow, event, false);
            outcomes.push(recordRun(state, workflow, event, result, false));
        });

        if (outcomes.length > 0) writeState(state);
        else {
            const hasNewProcessedEvent = state.workflows.some((workflow) =>
                workflow.processedEvents &&
                workflow.processedEvents.includes(`${trigger}:${event.eventId || event.id || event.invoiceNumber || event.email}`)
            );
            if (hasNewProcessedEvent) writeState(state);
        }
        outcomes.forEach((run) => {
            window.dispatchEvent(new CustomEvent("finora:workflow-run", { detail: run }));
        });
        return outcomes;
    }

    function completeTask(id) {
        const state = readState();
        const task = state.tasks.find((item) => item.id === id);
        if (!task) throw new Error("Não foi possível encontrar esta tarefa.");
        task.completedAt = new Date().toISOString();
        writeState(state);
    }

    window.FinoraWorkflowEngine = {
        getState: readState,
        saveWorkflow,
        toggleWorkflow,
        deleteWorkflow,
        runTest,
        dispatch,
        completeTask
    };
})();
