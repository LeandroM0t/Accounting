(() => {
  const controlsScriptUrl = document.currentScript?.src;
  const storageKeys = {
    language: "finora.language",
    theme: "finora.theme",
  };
  const languages = ["pt-AO", "en", "fr", "zh-CN"];
  const translations = {
    en: {
      "Não existem notificações novas.": "No new notifications.",
      "Terminar sessão": "Sign out",
      "Ver utilizador": "View user",
      "Factura vencida": "Overdue invoice",
      "Perfil de Carlos Pacavira": "Carlos Pacavira's profile",
      "Perfil do utilizador": "User profile",
      "Fechar": "Close",
      "Crie, acompanhe e gerencie todas as suas facturas num só lugar.": "Create, track, and manage all your invoices in one place.",
      "Uma visão clara da sua receita, facturas e pagamentos recebidos.": "A clear view of your revenue, invoices, and received payments.",
      "Uma visão clara da sua receita, facturas e pagamentos recebidos": "A clear view of your revenue, invoices, and received payments.",
      "Pessoas com acesso": "People with access",
      "Utilizadores activos": "Active users",
      "Convites pendentes": "Pending invitations",
      "Última actividade": "Last activity",
      "A aguardar aceitação": "Awaiting acceptance",
      "Todos os módulos": "All modules",
      "Facturação e relatórios": "Invoicing and reports",
      "Facturação e clientes": "Invoicing and clients",
      "Apenas leitura": "Read only",
      "Criar workflow": "Create workflow",
      "Comece a automatizar tarefas": "Start automating tasks",
      "Criar o primeiro workflow": "Create your first workflow",
      "Histórico de execuções": "Execution history",
      "Tarefas de acompanhamento": "Follow-up tasks",
      "Total faturado": "Total invoiced",
      "Pessoas com acesso à empresa": "People with company access",
      "Acesso total à empresa": "Full company access",
      "Uma plataforma de contabilidade": "An accounting platform",
      "moderna, segura e acessível.": "modern, secure, and accessible.",
      "Finora . Aplicativo de faturação": "Finora · Invoicing app",
      "Bem-vindo de volta": "Welcome back",
      "Entre com o email associado à sua conta.": "Sign in with the email associated with your account.",
      "Email": "Email",
      "Lembrar-me": "Remember me",
      "Esqueceu a palavra-passe": "Forgot password",
      "Após entrar, as permissões da sua conta determinam o acesso ao portal do cliente ou a à Área administrativa.": "Your account permissions determine access to the client portal or administration area.",
      "Precisa de ajuda?": "Need help?",
      "Contacte a Finora.": "Contact Finora.",
      "Acesso seguro . Privacidade . Termos de utilização": "Secure access · Privacy · Terms of use",
      "Inovação": "Innovation",
      "Consulte as suas faturas e descarregue os documentos em PDF.": "View your invoices and download PDF documents.",
      "Parceria": "Partnership",
      "Pague com confiança e acompanhe o estado de cada pagamento.": "Pay with confidence and track each payment.",
      "Crescimento": "Growth",
      "Acesso protegido & tudo a tempo e hora": "Protected access, right on time",
      "Recuperar acesso": "Recover access",
      "Esqueceu a palavra-passe?": "Forgot your password?",
      "Introduza o email associado à sua conta para recuperar o acesso.": "Enter the email associated with your account to recover access.",
      "Enviar instruções": "Send instructions",
      "Por segurança, certifique que o seu email esteja correto antes de enviar as instruções de recuperação.": "For security, make sure your email is correct before sending recovery instructions.",
      "Voltar ao login": "Back to sign in",
      "Definir nova palavra-passe": "Set a new password",
      "Crie uma palavra-passe única, diferente da anterior, para proteger a sua conta.": "Create a unique password, different from your previous one, to protect your account.",
      "Nova palavra-passe": "New password",
      "Confirmar palavra-passe": "Confirm password",
      "A palavra-passe deve incluir:": "Your password must include:",
      "Pelo menos 8 caracteres": "At least 8 characters",
      "Uma letra maiúscula e uma minúscula": "One uppercase and one lowercase letter",
      "Um número e um carácter especial": "One number and one special character",
      "Guardar nova palavra-passe": "Save new password",
      "Consulte o seu email": "Check your email",
      "Se o email indicado estiver associado a uma conta, receberá uma ligação para definir uma nova palavra-passe.": "If the email is associated with an account, you will receive a link to set a new password.",
      "Não recebeu instruções?": "Didn't receive instructions?",
      "Verifique a pasta de spam e aguarde alguns minutos. Pode voltar atrás para confirmar o email e tentar novamente.": "Check your spam folder and wait a few minutes. You can go back to confirm the email and try again.",
      "Tentar com outro email": "Try another email",
      "Idioma": "Language",
      "Login": "Sign in",
      "Introduza o seu email": "Enter your email",
      "Introduza a sua palavra-passe": "Enter your password",
      "Mostrar palavra-passe": "Show password",
      "Mais controlo. Mais Eficiência. Um parceiro para o seu crescimento": "More control. More efficiency. A partner in your growth.",
      "Dashboard | Finora": "Dashboard | Finora",
      "Facturas | Finora": "Invoices | Finora",
      "Utilizadores e permissões | Finora": "Users and permissions | Finora",
      "Workflow | Finora": "Workflow | Finora",
      "Empresas | Finora": "Companies | Finora",
      "Clientes | Finora": "Clients | Finora",
      "Produtos | Finora": "Products | Finora",
      "Pagamentos | Finora": "Payments | Finora",
      "Subscrições | Finora": "Subscriptions | Finora",
      "Relatórios | Finora": "Reports | Finora",
      "Logística | Finora": "Logistics | Finora",
      "Opções | Finora": "Settings | Finora",
      "Login | Finora": "Sign in | Finora",
      "Recuperar palavra-passe | Finora": "Recover password | Finora",
      "Definir nova palavra-passe | Finora": "Set a new password | Finora",
      "Consulte o seu email | Finora": "Check your email | Finora",
      "Toda a receita": "All revenue",
      "Receita total": "Total revenue",
      "Total faturado": "Total invoiced",
      "Facturas recentes": "Recent invoices",
      "Ver todas as facturas": "View all invoices",
      "Número de Factura": "Invoice number",
      "Cliente": "Client",
      "Quantia": "Amount",
      "Data de vencimento": "Due date",
      "Acção": "Action",
      "Pago": "Paid",
      "Pendente": "Pending",
      "Rascunho": "Draft",
      "Exportar": "Export",
      "Este mês": "This month",
      "Este Mês": "This month",
      "Todos os valores em Kwanza": "All amounts in Kwanza",
      "Total de utilizadores": "Total users",
      "Activos": "Active",
      "Activo": "Active",
      "Gestora": "Manager",
      "Contabilista": "Accountant",
      "Convite pendente": "Invitation pending",
      "Função": "Role",
      "Acções": "Actions",
      "A mostrar 6 utilizadores": "Showing 6 users",
      "Os seus workflows": "Your workflows",
      "Workflows criados": "Workflows created",
      "Activos": "Active",
      "Execuções": "Runs",
      "Tarefas abertas": "Open tasks",
      "AUTOMAÇÕES FINORA": "FINORA AUTOMATIONS",
      "Automatize tarefas usando eventos e acções da Finora.": "Automate tasks using Finora events and actions.",
      "Configure o evento, as condições e as acções de cada regra.": "Configure the event, conditions, and actions for each rule.",
      "Crie um workflow para reagir a facturas ou convites de utilizadores.": "Create a workflow to respond to invoices or user invitations.",
      "A executar automaticamente": "Running automatically",
      "Inclui execuções de teste": "Includes test runs",
      "Criadas pelas automações": "Created by automations",
      "Itens criados pelos workflows.": "Items created by workflows.",
      "Actividade recente e resultados dos testes.": "Recent activity and test results.",
      "Regras guardadas neste navegador": "Rules saved in this browser",
      "Eliminar workflow?": "Delete workflow?",
      "Eliminar workflow": "Delete workflow",
      "As funções definem as acções disponíveis para cada utilizador.": "Roles define the actions available to each user.",
      "Consulta informações e relatórios sem alterar dados.": "View information and reports without making changes.",
      "Cria e acompanha facturas, pagamentos e dados de clientes.": "Create and track invoices, payments, and client information.",
      "Gere facturação, clientes, produtos e acompanha relatórios.": "Manage invoicing, clients, products, and reports.",
      "Preencha os dados para adicionar um utilizador à empresa.": "Complete the details to add a user to the company.",
      "Defina um perfil e os módulos a que terá acesso.": "Define a role and the modules it can access.",
      "Os dados desta demonstração ficam apenas nesta página.": "Demonstration data is stored on this page only.",
      "Os perfis e permissões desta demonstração são guardados apenas nesta página.": "Demonstration roles and permissions are stored on this page only.",
      "Seleccione um utilizador para editar ou eliminar.": "Select a user to edit or delete.",
      "Seleccione um perfil para editar ou eliminar.": "Select a role to edit or delete.",
      "Esta acção não pode ser desfeita.": "This action cannot be undone.",
      "A mostrar 6 utilizadores": "Showing 6 users",
      "Convite enviado há 2 dias": "Invitation sent 2 days ago",
      "Enviar notificações de pagamentos": "Send payment notifications",
      "24 facturas aguardando pagamento": "24 invoices awaiting payment",
      "8 facturas vencidas": "8 overdue invoices",
      "6 facturas vencidas": "6 overdue invoices",
      "6 facturas em atraso totalizam 8,240.00 Kz. Envie uma notificação para ajudar os clientes a manter os pagamentos em ordem.": "6 overdue invoices total 8,240.00 Kz. Send a reminder to help clients keep payments on track.",
      "Adicione os serviços, reveja os valores e crie uma nova factura.": "Add services, review the amounts, and create a new invoice.",
      "da receita arrecadada": "of revenue collected",
      "Não vencido": "Not overdue",
      "Mês passado": "Last month",
      "Diário⌄": "Daily⌄",
      "Agregado": "Collected",
      "Editar factura": "Edit invoice",
      "ADMINISTRAÇÃO · ST. ANDREWS": "ADMINISTRATION · ST. ANDREWS",
      "Produto / serviço": "Product / service",
      "Identidade de marca": "Brand identity",
      "Serviços de faturação": "Invoicing services",
      "Sem imposto · 0%": "No tax · 0%",
      "Imposto · 7%": "Tax · 7%",
      "Imposto · 14%": "Tax · 14%",
      "Imposto / desconto": "Tax / discount",
      "Enviar a factura por e-mail após a criação": "Email the invoice after creation",
      "O envio por e-mail depende da configuração do serviço de faturação.": "Email delivery depends on the invoicing service configuration.",
      "Número da factura": "Invoice number",
      "Gerir empresas": "Manage companies",
      "Consulte indicadores e relatórios da sua faturação.": "View invoicing metrics and reports.",
      "Consulte e gira os clientes da sua empresa.": "View and manage your company's clients.",
      "Acompanhe os pagamentos recebidos pela sua empresa.": "Track payments received by your company.",
      "Acesso actualmente activo": "Currently active access",
      "Acesso total à empresa, incluindo gestão de utilizadores e permissões.": "Full company access, including user and permission management.",
      "Acompanhe as expedições, entregas e operações logísticas da sua empresa.": "Track your company's shipments, deliveries, and logistics.",
      "Acompanhe os pagamentos recebidos pela sua empresa.": "Track payments received by your company.",
      "Ajuda e suporte": "Help and support",
      "Administrador": "Administrator",
      "Adicionar linha": "Add line",
      "Aguardando pagamento": "Awaiting payment",
      "Atrasado": "Overdue",
      "Cancelar": "Cancel",
      "Clientes": "Clients",
      "Como prefere chamar esta aplicação?": "What would you like to call this application?",
      "Consultar e gerir os clientes da sua empresa.": "View and manage your company's clients.",
      "Controle quem tem acesso à sua empresa e o que cada pessoa pode fazer.": "Control who has access to your company and what each person can do.",
      "Criar factura": "Create invoice",
      "Criar perfil": "Create profile",
      "Criar utilizador": "Create user",
      "Dashboard": "Dashboard",
      "Data de emissão": "Issue date",
      "Data de vencimento": "Due date",
      "Descrição": "Description",
      "Editar": "Edit",
      "Eliminar": "Delete",
      "Empresa de Faturação": "Invoicing company",
      "Empresa seleccionada": "Selected company",
      "Empresas": "Companies",
      "Em breve": "Coming soon",
      "Enviar a factura por e-mail após a criação": "Email the invoice after creation",
      "Enviar as Notificações": "Send notifications",
      "Estado": "Status",
      "Facturas": "Invoices",
      "Facturação": "Invoicing",
      "Filtros": "Filters",
      "Formato de exportação": "Export format",
      "Gira as definições e os fluxos de trabalho da sua empresa.": "Manage your company's settings and workflows.",
      "Gira os produtos e serviços disponíveis para faturação.": "Manage products and services available for invoicing.",
      "Gira as subscrições recorrentes da sua empresa.": "Manage your company's recurring subscriptions.",
      "Gira as empresas associadas aos seus clientes.": "Manage companies associated with your clients.",
      "Idioma": "Language",
      "Imposto": "Tax",
      "Inglês": "English",
      "Logística": "Logistics",
      "Lembrar": "Remind",
      "Mais controlo. Mais Eficiência. Um parceiro para o seu crescimento": "More control. More efficiency. A partner in your growth.",
      "Mantenha seu fluxo de caixa em movimento": "Keep your cash flow moving",
      "Mostrar": "Show",
      "Nome completo": "Full name",
      "Nome do perfil": "Profile name",
      "Nota para o cliente": "Note to client",
      "Notificações": "Notifications",
      "Número da factura": "Invoice number",
      "Opções": "Settings",
      "Opções ou serviços": "Settings or services",
      "Outro serviço": "Other service",
      "Pagamentos": "Payments",
      "Palavra-passe": "Password",
      "Pendente": "Pending",
      "Perfil": "Profile",
      "Perfis de acesso": "Access profiles",
      "Preço unitário": "Unit price",
      "Produtos": "Products",
      "Quantidade": "Quantity",
      "Relatórios": "Reports",
      "Resumo": "Overview",
      "Resumo da faturação": "Invoicing overview",
      "Saúde da colecção": "Collection health",
      "Seleccione um cliente": "Select a client",
      "Seleccionar idioma": "Select language",
      "Subscrições": "Subscriptions",
      "Tema claro": "Light theme",
      "Tema escuro": "Dark theme",
      "Total da factura": "Invoice total",
      "Total de utilizadores": "Total users",
      "Todas as Facturas": "All invoices",
      "Utilizador": "User",
      "Utilizadores": "Users",
      "Utilizadores e permissões": "Users and permissions",
      "Ver utilizador": "View user",
      "Vencido": "Overdue",
      "Visualizar factura": "View invoice",
      "Workflow": "Workflow",
      "A plataforma de contabilidade": "The accounting platform",
      "Uma plataforma de contabilidade": "An accounting platform",
      "moderna, segura e acessível.": "modern, secure, and accessible.",
      "Simplifique a gestão. Potencie o seu negócio.": "Simplify management. Empower your business.",
      "Confiança": "Trust",
      "Tudo num só lugar": "Everything in one place",
      "Recuperar palavra-passe": "Recover password",
      "Entrar": "Sign in",
      "E-mail": "Email",
    },
    fr: {
      "Não existem notificações novas.": "Aucune nouvelle notification.",
      "Terminar sessão": "Se déconnecter",
      "Ver utilizador": "Voir l'utilisateur",
      "Factura vencida": "Facture en retard",
      "Perfil de Carlos Pacavira": "Profil de Carlos Pacavira",
      "Perfil do utilizador": "Profil utilisateur",
      "Fechar": "Fermer",
      "Crie, acompanhe e gerencie todas as suas facturas num só lugar.": "Créez, suivez et gérez toutes vos factures au même endroit.",
      "Uma visão clara da sua receita, facturas e pagamentos recebidos.": "Une vue claire de vos revenus, factures et paiements reçus.",
      "Uma visão clara da sua receita, facturas e pagamentos recebidos": "Une vue claire de vos revenus, factures et paiements reçus.",
      "Pessoas com acesso": "Personnes ayant accès",
      "Utilizadores activos": "Utilisateurs actifs",
      "Convites pendentes": "Invitations en attente",
      "Última actividade": "Dernière activité",
      "A aguardar aceitação": "En attente d'acceptation",
      "Todos os módulos": "Tous les modules",
      "Facturação e relatórios": "Facturation et rapports",
      "Facturação e clientes": "Facturation et clients",
      "Apenas leitura": "Lecture seule",
      "Criar workflow": "Créer un flux de travail",
      "Comece a automatizar tarefas": "Commencez à automatiser les tâches",
      "Criar o primeiro workflow": "Créer le premier flux de travail",
      "Histórico de execuções": "Historique d'exécution",
      "Tarefas de acompanhamento": "Tâches de suivi",
      "Total faturado": "Total facturé",
      "Pessoas com acesso à empresa": "Personnes ayant accès à l'entreprise",
      "Acesso total à empresa": "Accès complet à l'entreprise",
      "Uma plataforma de contabilidade": "Une plateforme comptable",
      "moderna, segura e acessível.": "moderne, sécurisée et accessible.",
      "Finora . Aplicativo de faturação": "Finora · Application de facturation",
      "Bem-vindo de volta": "Bon retour",
      "Entre com o email associado à sua conta.": "Connectez-vous avec l'adresse e-mail associée à votre compte.",
      "Email": "E-mail",
      "Lembrar-me": "Se souvenir de moi",
      "Esqueceu a palavra-passe": "Mot de passe oublié",
      "Após entrar, as permissões da sua conta determinam o acesso ao portal do cliente ou a à Área administrativa.": "Les autorisations de votre compte déterminent l'accès au portail client ou à l'espace d'administration.",
      "Precisa de ajuda?": "Besoin d'aide ?",
      "Contacte a Finora.": "Contactez Finora.",
      "Acesso seguro . Privacidade . Termos de utilização": "Accès sécurisé · Confidentialité · Conditions d'utilisation",
      "Inovação": "Innovation",
      "Consulte as suas faturas e descarregue os documentos em PDF.": "Consultez vos factures et téléchargez les documents PDF.",
      "Parceria": "Partenariat",
      "Pague com confiança e acompanhe o estado de cada pagamento.": "Payez en toute confiance et suivez chaque paiement.",
      "Crescimento": "Croissance",
      "Acesso protegido & tudo a tempo e hora": "Accès protégé, toujours à temps",
      "Recuperar acesso": "Récupérer l'accès",
      "Esqueceu a palavra-passe?": "Mot de passe oublié ?",
      "Introduza o email associado à sua conta para recuperar o acesso.": "Saisissez l'adresse e-mail associée à votre compte pour récupérer l'accès.",
      "Enviar instruções": "Envoyer les instructions",
      "Por segurança, certifique que o seu email esteja correto antes de enviar as instruções de recuperação.": "Pour votre sécurité, vérifiez l'adresse e-mail avant d'envoyer les instructions de récupération.",
      "Voltar ao login": "Retour à la connexion",
      "Definir nova palavra-passe": "Définir un nouveau mot de passe",
      "Crie uma palavra-passe única, diferente da anterior, para proteger a sua conta.": "Créez un mot de passe unique, différent du précédent, pour protéger votre compte.",
      "Nova palavra-passe": "Nouveau mot de passe",
      "Confirmar palavra-passe": "Confirmer le mot de passe",
      "A palavra-passe deve incluir:": "Votre mot de passe doit contenir :",
      "Pelo menos 8 caracteres": "Au moins 8 caractères",
      "Uma letra maiúscula e uma minúscula": "Une majuscule et une minuscule",
      "Um número e um carácter especial": "Un chiffre et un caractère spécial",
      "Guardar nova palavra-passe": "Enregistrer le nouveau mot de passe",
      "Consulte o seu email": "Consultez votre e-mail",
      "Se o email indicado estiver associado a uma conta, receberá uma ligação para definir uma nova palavra-passe.": "Si cette adresse e-mail est associée à un compte, vous recevrez un lien pour définir un nouveau mot de passe.",
      "Não recebeu instruções?": "Vous n'avez pas reçu les instructions ?",
      "Verifique a pasta de spam e aguarde alguns minutos. Pode voltar atrás para confirmar o email e tentar novamente.": "Vérifiez vos courriers indésirables et patientez quelques minutes. Vous pouvez revenir en arrière pour vérifier l'adresse e-mail et réessayer.",
      "Tentar com outro email": "Essayer avec une autre adresse e-mail",
      "Receita total": "Revenu total",
      "Facturas recentes": "Factures récentes",
      "Ver todas as facturas": "Voir toutes les factures",
      "Número de Factura": "Numéro de facture",
      "Cliente": "Client",
      "Quantia": "Montant",
      "Acção": "Action",
      "Pago": "Payé",
      "Rascunho": "Brouillon",
      "Exportar": "Exporter",
      "Este mês": "Ce mois-ci",
      "Este Mês": "Ce mois-ci",
      "Todos os valores em Kwanza": "Tous les montants en kwanza",
      "Activos": "Actifs",
      "Activo": "Actif",
      "Gestora": "Gestionnaire",
      "Contabilista": "Comptable",
      "Convite pendente": "Invitation en attente",
      "Função": "Rôle",
      "Acções": "Actions",
      "A mostrar 6 utilizadores": "Affichage de 6 utilisateurs",
      "Os seus workflows": "Vos flux de travail",
      "Workflows criados": "Flux de travail créés",
      "Execuções": "Exécutions",
      "Tarefas abertas": "Tâches ouvertes",
      "AUTOMAÇÕES FINORA": "AUTOMATISATIONS FINORA",
      "Automatize tarefas usando eventos e acções da Finora.": "Automatisez les tâches à l'aide des événements et actions de Finora.",
      "Configure o evento, as condições e as acções de cada regra.": "Configurez l'événement, les conditions et les actions de chaque règle.",
      "Crie um workflow para reagir a facturas ou convites de utilizadores.": "Créez un flux de travail pour réagir aux factures ou aux invitations d'utilisateurs.",
      "A executar automaticamente": "En cours d'exécution automatique",
      "Inclui execuções de teste": "Inclut les exécutions de test",
      "Criadas pelas automações": "Créées par les automatisations",
      "Itens criados pelos workflows.": "Éléments créés par les flux de travail.",
      "Actividade recente e resultados dos testes.": "Activité récente et résultats des tests.",
      "Regras guardadas neste navegador": "Règles enregistrées dans ce navigateur",
      "Eliminar workflow?": "Supprimer le flux de travail ?",
      "Eliminar workflow": "Supprimer le flux de travail",
      "As funções definem as acções disponíveis para cada utilizador.": "Les rôles définissent les actions disponibles pour chaque utilisateur.",
      "Consulta informações e relatórios sem alterar dados.": "Consultez les informations et rapports sans les modifier.",
      "Cria e acompanha facturas, pagamentos e dados de clientes.": "Créez et suivez les factures, paiements et informations clients.",
      "Gere facturação, clientes, produtos e acompanha relatórios.": "Gérez la facturation, les clients, les produits et les rapports.",
      "Preencha os dados para adicionar um utilizador à empresa.": "Renseignez les informations pour ajouter un utilisateur à l'entreprise.",
      "Defina um perfil e os módulos a que terá acesso.": "Définissez un profil et les modules auxquels il peut accéder.",
      "Os dados desta demonstração ficam apenas nesta página.": "Les données de démonstration sont enregistrées uniquement sur cette page.",
      "Os perfis e permissões desta demonstração são guardados apenas nesta página.": "Les profils et autorisations de démonstration sont enregistrés uniquement sur cette page.",
      "Seleccione um utilizador para editar ou eliminar.": "Sélectionnez un utilisateur à modifier ou supprimer.",
      "Seleccione um perfil para editar ou eliminar.": "Sélectionnez un profil à modifier ou supprimer.",
      "Esta acção não pode ser desfeita.": "Cette action est irréversible.",
      "Convite enviado há 2 dias": "Invitation envoyée il y a 2 jours",
      "Enviar notificações de pagamentos": "Envoyer des notifications de paiement",
      "24 facturas aguardando pagamento": "24 factures en attente de paiement",
      "8 facturas vencidas": "8 factures en retard",
      "6 facturas vencidas": "6 factures en retard",
      "6 facturas em atraso totalizam 8,240.00 Kz. Envie uma notificação para ajudar os clientes a manter os pagamentos em ordem.": "6 factures en retard totalisent 8 240,00 Kz. Envoyez un rappel pour aider vos clients à régler leurs paiements.",
      "Adicione os serviços, reveja os valores e crie uma nova factura.": "Ajoutez des services, vérifiez les montants et créez une facture.",
      "da receita arrecadada": "des revenus encaissés",
      "Não vencido": "Non échue",
      "Mês passado": "Le mois dernier",
      "Diário⌄": "Quotidien⌄",
      "Agregado": "Encaissé",
      "Editar factura": "Modifier la facture",
      "ADMINISTRAÇÃO · ST. ANDREWS": "ADMINISTRATION · ST. ANDREWS",
      "Produto / serviço": "Produit / service",
      "Identidade de marca": "Identité de marque",
      "Serviços de faturação": "Services de facturation",
      "Sem imposto · 0%": "Sans taxe · 0 %",
      "Imposto · 7%": "Taxe · 7 %",
      "Imposto · 14%": "Taxe · 14 %",
      "Imposto / desconto": "Taxe / remise",
      "O envio por e-mail depende da configuração do serviço de faturação.": "L'envoi par e-mail dépend de la configuration du service de facturation.",
      "Gerir empresas": "Gérer les entreprises",
      "Consulte indicadores e relatórios da sua faturação.": "Consultez les indicateurs et rapports de facturation.",
      "Consulte e gira os clientes da sua empresa.": "Consultez et gérez les clients de votre entreprise.",
      "Ajuda e suporte": "Aide et assistance",
      "Administrador": "Administrateur",
      "Adicionar linha": "Ajouter une ligne",
      "Acompanhe as expedições, entregas e operações logísticas da sua empresa.": "Suivez les expéditions, livraisons et opérations logistiques de votre entreprise.",
      "Acompanhe os pagamentos recebidos pela sua empresa.": "Suivez les paiements reçus par votre entreprise.",
      "Atrasado": "En retard",
      "Cancelar": "Annuler",
      "Clientes": "Clients",
      "Controle quem tem acesso à sua empresa e o que cada pessoa pode fazer.": "Gérez les accès à votre entreprise et les actions autorisées.",
      "Criar factura": "Créer une facture",
      "Criar perfil": "Créer un profil",
      "Criar utilizador": "Créer un utilisateur",
      "Dashboard": "Tableau de bord",
      "Data de emissão": "Date d'émission",
      "Data de vencimento": "Date d'échéance",
      "Descrição": "Description",
      "Editar": "Modifier",
      "Eliminar": "Supprimer",
      "Empresa de Faturação": "Entreprise de facturation",
      "Empresa seleccionada": "Entreprise sélectionnée",
      "Empresas": "Entreprises",
      "Em breve": "Bientôt",
      "Enviar a factura por e-mail após a criação": "Envoyer la facture par e-mail après sa création",
      "Estado": "Statut",
      "Facturas": "Factures",
      "Facturação": "Facturation",
      "Filtros": "Filtres",
      "Formato de exportação": "Format d'exportation",
      "Gira as definições e os fluxos de trabalho da sua empresa.": "Gérez les paramètres et les flux de travail de votre entreprise.",
      "Gira os produtos e serviços disponíveis para faturação.": "Gérez les produits et services disponibles pour la facturation.",
      "Gira as subscrições recorrentes da sua empresa.": "Gérez les abonnements récurrents de votre entreprise.",
      "Gira as empresas associadas aos seus clientes.": "Gérez les entreprises associées à vos clients.",
      "Idioma": "Langue",
      "Login": "Connexion",
      "Introduza o seu email": "Saisissez votre adresse e-mail",
      "Introduza a sua palavra-passe": "Saisissez votre mot de passe",
      "Mostrar palavra-passe": "Afficher le mot de passe",
      "Mais controlo. Mais Eficiência. Um parceiro para o seu crescimento": "Plus de contrôle. Plus d'efficacité. Un partenaire pour votre croissance.",
      "Dashboard | Finora": "Tableau de bord | Finora",
      "Facturas | Finora": "Factures | Finora",
      "Utilizadores e permissões | Finora": "Utilisateurs et autorisations | Finora",
      "Workflow | Finora": "Flux de travail | Finora",
      "Empresas | Finora": "Entreprises | Finora",
      "Clientes | Finora": "Clients | Finora",
      "Produtos | Finora": "Produits | Finora",
      "Pagamentos | Finora": "Paiements | Finora",
      "Subscrições | Finora": "Abonnements | Finora",
      "Relatórios | Finora": "Rapports | Finora",
      "Logística | Finora": "Logistique | Finora",
      "Opções | Finora": "Options | Finora",
      "Login | Finora": "Connexion | Finora",
      "Recuperar palavra-passe | Finora": "Récupérer le mot de passe | Finora",
      "Definir nova palavra-passe | Finora": "Définir un nouveau mot de passe | Finora",
      "Consulte o seu email | Finora": "Consultez votre e-mail | Finora",
      "Imposto": "Taxe",
      "Logística": "Logistique",
      "Lembrar": "Relancer",
      "Mantenha seu fluxo de caixa em movimento": "Gardez votre trésorerie en mouvement",
      "Mostrar": "Afficher",
      "Nome completo": "Nom complet",
      "Nome do perfil": "Nom du profil",
      "Nota para o cliente": "Note au client",
      "Notificações": "Notifications",
      "Número da factura": "Numéro de facture",
      "Opções": "Options",
      "Opções ou serviços": "Options ou services",
      "Outro serviço": "Autre service",
      "Pagamentos": "Paiements",
      "Palavra-passe": "Mot de passe",
      "Pendente": "En attente",
      "Perfil": "Profil",
      "Perfis de acesso": "Profils d'accès",
      "Preço unitário": "Prix unitaire",
      "Produtos": "Produits",
      "Quantidade": "Quantité",
      "Relatórios": "Rapports",
      "Resumo": "Résumé",
      "Resumo da faturação": "Résumé de la facturation",
      "Saúde da colecção": "État des encaissements",
      "Seleccione um cliente": "Sélectionnez un client",
      "Seleccionar idioma": "Choisir la langue",
      "Subscrições": "Abonnements",
      "Tema claro": "Thème clair",
      "Tema escuro": "Thème sombre",
      "Total da factura": "Total de la facture",
      "Total de utilizadores": "Nombre total d'utilisateurs",
      "Todas as Facturas": "Toutes les factures",
      "Utilizador": "Utilisateur",
      "Utilizadores": "Utilisateurs",
      "Utilizadores e permissões": "Utilisateurs et autorisations",
      "Ver utilizador": "Voir l'utilisateur",
      "Vencido": "En retard",
      "Visualizar factura": "Voir la facture",
      "Workflow": "Flux de travail",
      "Uma plataforma de contabilidade": "Une plateforme comptable",
      "moderna, segura e acessível.": "moderne, sécurisée et accessible.",
      "Simplifique a gestão. Potencie o seu negócio.": "Simplifiez la gestion. Développez votre activité.",
      "Confiança": "Confiance",
      "Tudo num só lugar": "Tout au même endroit",
      "Recuperar palavra-passe": "Récupérer le mot de passe",
      "Entrar": "Se connecter",
      "E-mail": "E-mail",
    },
    "zh-CN": {
      "Não existem notificações novas.": "暂无新通知",
      "Terminar sessão": "退出登录",
      "Ver utilizador": "查看用户",
      "Factura vencida": "逾期发票",
      "Perfil de Carlos Pacavira": "Carlos Pacavira 的个人资料",
      "Perfil do utilizador": "用户个人资料",
      "Fechar": "关闭",
      "Crie, acompanhe e gerencie todas as suas facturas num só lugar.": "在一处创建、跟踪和管理所有发票。",
      "Uma visão clara da sua receita, facturas e pagamentos recebidos.": "清晰查看收入、发票和已收款项。",
      "Uma visão clara da sua receita, facturas e pagamentos recebidos": "清晰查看收入、发票和已收款项。",
      "Pessoas com acesso": "有访问权限的人员",
      "Utilizadores activos": "活跃用户",
      "Convites pendentes": "待处理邀请",
      "Última actividade": "最近活动",
      "A aguardar aceitação": "等待接受",
      "Todos os módulos": "所有模块",
      "Facturação e relatórios": "开票和报告",
      "Facturação e clientes": "开票和客户",
      "Apenas leitura": "只读",
      "Criar workflow": "创建工作流",
      "Comece a automatizar tarefas": "开始自动化任务",
      "Criar o primeiro workflow": "创建第一个工作流",
      "Histórico de execuções": "运行历史",
      "Tarefas de acompanhamento": "跟进任务",
      "Total faturado": "开票总额",
      "Pessoas com acesso à empresa": "有公司访问权限的人员",
      "Acesso total à empresa": "公司完整访问权限",
      "Uma plataforma de contabilidade": "会计平台",
      "moderna, segura e acessível.": "现代、安全且易于使用。",
      "Finora . Aplicativo de faturação": "Finora · 开票应用",
      "Bem-vindo de volta": "欢迎回来",
      "Entre com o email associado à sua conta.": "使用与账户关联的电子邮件登录。",
      "Email": "电子邮件",
      "Lembrar-me": "记住我",
      "Esqueceu a palavra-passe": "忘记密码",
      "Após entrar, as permissões da sua conta determinam o acesso ao portal do cliente ou a à Área administrativa.": "您的账户权限决定您可以访问客户门户还是管理区域。",
      "Precisa de ajuda?": "需要帮助？",
      "Contacte a Finora.": "联系 Finora。",
      "Acesso seguro . Privacidade . Termos de utilização": "安全访问 · 隐私 · 使用条款",
      "Inovação": "创新",
      "Consulte as suas faturas e descarregue os documentos em PDF.": "查看发票并下载 PDF 文件。",
      "Parceria": "合作",
      "Pague com confiança e acompanhe o estado de cada pagamento.": "放心付款并跟踪每笔付款状态。",
      "Crescimento": "成长",
      "Acesso protegido & tudo a tempo e hora": "安全访问，准时无忧",
      "Recuperar acesso": "恢复访问",
      "Esqueceu a palavra-passe?": "忘记密码？",
      "Introduza o email associado à sua conta para recuperar o acesso.": "输入与账户关联的电子邮件以恢复访问。",
      "Enviar instruções": "发送说明",
      "Por segurança, certifique que o seu email esteja correto antes de enviar as instruções de recuperação.": "为确保安全，请在发送恢复说明前确认电子邮件地址正确。",
      "Voltar ao login": "返回登录",
      "Definir nova palavra-passe": "设置新密码",
      "Crie uma palavra-passe única, diferente da anterior, para proteger a sua conta.": "创建一个与旧密码不同的唯一密码以保护账户。",
      "Nova palavra-passe": "新密码",
      "Confirmar palavra-passe": "确认密码",
      "A palavra-passe deve incluir:": "密码必须包含：",
      "Pelo menos 8 caracteres": "至少 8 个字符",
      "Uma letra maiúscula e uma minúscula": "一个大写字母和一个小写字母",
      "Um número e um carácter especial": "一个数字和一个特殊字符",
      "Guardar nova palavra-passe": "保存新密码",
      "Consulte o seu email": "查看电子邮件",
      "Se o email indicado estiver associado a uma conta, receberá uma ligação para definir uma nova palavra-passe.": "如果该电子邮件关联到账户，您将收到设置新密码的链接。",
      "Não recebeu instruções?": "没有收到说明？",
      "Verifique a pasta de spam e aguarde alguns minutos. Pode voltar atrás para confirmar o email e tentar novamente.": "请检查垃圾邮件文件夹并稍等几分钟。您可以返回确认电子邮件后重试。",
      "Tentar com outro email": "尝试其他电子邮件",
      "Receita total": "总收入",
      "Facturas recentes": "最近发票",
      "Ver todas as facturas": "查看所有发票",
      "Número de Factura": "发票编号",
      "Cliente": "客户",
      "Quantia": "金额",
      "Acção": "操作",
      "Pago": "已支付",
      "Rascunho": "草稿",
      "Exportar": "导出",
      "Este mês": "本月",
      "Este Mês": "本月",
      "Todos os valores em Kwanza": "所有金额均为宽扎",
      "Activos": "活跃",
      "Activo": "活跃",
      "Gestora": "经理",
      "Contabilista": "会计",
      "Convite pendente": "待处理邀请",
      "Função": "角色",
      "Acções": "操作",
      "A mostrar 6 utilizadores": "显示 6 位用户",
      "Os seus workflows": "您的工作流",
      "Workflows criados": "已创建工作流",
      "Execuções": "运行次数",
      "Tarefas abertas": "待处理任务",
      "AUTOMAÇÕES FINORA": "FINORA 自动化",
      "Automatize tarefas usando eventos e acções da Finora.": "使用 Finora 事件和操作自动执行任务。",
      "Configure o evento, as condições e as acções de cada regra.": "配置每条规则的事件、条件和操作。",
      "Crie um workflow para reagir a facturas ou convites de utilizadores.": "创建工作流以响应发票或用户邀请。",
      "A executar automaticamente": "自动运行",
      "Inclui execuções de teste": "包括测试运行",
      "Criadas pelas automações": "由自动化创建",
      "Itens criados pelos workflows.": "由工作流创建的项目。",
      "Actividade recente e resultados dos testes.": "最近活动和测试结果。",
      "Regras guardadas neste navegador": "规则保存在此浏览器中",
      "Eliminar workflow?": "删除工作流？",
      "Eliminar workflow": "删除工作流",
      "As funções definem as acções disponíveis para cada utilizador.": "角色定义每位用户可执行的操作。",
      "Consulta informações e relatórios sem alterar dados.": "查看信息和报告，但不进行更改。",
      "Cria e acompanha facturas, pagamentos e dados de clientes.": "创建并跟踪发票、付款和客户信息。",
      "Gere facturação, clientes, produtos e acompanha relatórios.": "管理开票、客户、产品和报告。",
      "Preencha os dados para adicionar um utilizador à empresa.": "填写信息以将用户添加到公司。",
      "Defina um perfil e os módulos a que terá acesso.": "设置角色及其可访问的模块。",
      "Os dados desta demonstração ficam apenas nesta página.": "演示数据仅保存在此页面。",
      "Os perfis e permissões desta demonstração são guardados apenas nesta página.": "演示角色和权限仅保存在此页面。",
      "Seleccione um utilizador para editar ou eliminar.": "选择要编辑或删除的用户。",
      "Seleccione um perfil para editar ou eliminar.": "选择要编辑或删除的角色。",
      "Esta acção não pode ser desfeita.": "此操作无法撤销。",
      "Convite enviado há 2 dias": "邀请已发送 2 天",
      "Enviar notificações de pagamentos": "发送付款通知",
      "24 facturas aguardando pagamento": "24 张发票等待付款",
      "8 facturas vencidas": "8 张发票已逾期",
      "6 facturas vencidas": "6 张发票已逾期",
      "6 facturas em atraso totalizam 8,240.00 Kz. Envie uma notificação para ajudar os clientes a manter os pagamentos em ordem.": "6 张逾期发票共计 8,240.00 宽扎。发送提醒以帮助客户及时付款。",
      "Adicione os serviços, reveja os valores e crie uma nova factura.": "添加服务、检查金额并创建新发票。",
      "da receita arrecadada": "已收收入",
      "Não vencido": "未逾期",
      "Mês passado": "上个月",
      "Diário⌄": "每日⌄",
      "Agregado": "已收款",
      "Editar factura": "编辑发票",
      "ADMINISTRAÇÃO · ST. ANDREWS": "管理 · ST. ANDREWS",
      "Produto / serviço": "产品 / 服务",
      "Identidade de marca": "品牌形象",
      "Serviços de faturação": "开票服务",
      "Sem imposto · 0%": "无税 · 0%",
      "Imposto · 7%": "税费 · 7%",
      "Imposto · 14%": "税费 · 14%",
      "Imposto / desconto": "税费 / 折扣",
      "O envio por e-mail depende da configuração do serviço de faturação.": "电子邮件发送取决于开票服务设置。",
      "Gerir empresas": "管理公司",
      "Consulte indicadores e relatórios da sua faturação.": "查看开票指标和报告。",
      "Consulte e gira os clientes da sua empresa.": "查看和管理公司的客户。",
      "Ajuda e suporte": "帮助与支持",
      "Administrador": "管理员",
      "Adicionar linha": "添加行",
      "Acompanhe as expedições, entregas e operações logísticas da sua empresa.": "跟踪公司的货运、交付和物流运营。",
      "Acompanhe os pagamentos recebidos pela sua empresa.": "跟踪公司收到的付款。",
      "Atrasado": "逾期",
      "Cancelar": "取消",
      "Clientes": "客户",
      "Controle quem tem acesso à sua empresa e o que cada pessoa pode fazer.": "管理谁可以访问公司以及每个人可以执行的操作。",
      "Criar factura": "创建发票",
      "Criar perfil": "创建角色",
      "Criar utilizador": "创建用户",
      "Dashboard": "仪表板",
      "Data de emissão": "开票日期",
      "Data de vencimento": "到期日",
      "Descrição": "描述",
      "Editar": "编辑",
      "Eliminar": "删除",
      "Empresa de Faturação": "开票公司",
      "Empresa seleccionada": "已选公司",
      "Empresas": "公司",
      "Em breve": "即将推出",
      "Enviar a factura por e-mail após a criação": "创建后通过电子邮件发送发票",
      "Estado": "状态",
      "Facturas": "发票",
      "Facturação": "开票",
      "Filtros": "筛选",
      "Formato de exportação": "导出格式",
      "Gira as definições e os fluxos de trabalho da sua empresa.": "管理公司的设置和工作流。",
      "Gira os produtos e serviços disponíveis para faturação.": "管理可用于开票的产品和服务。",
      "Gira as subscrições recorrentes da sua empresa.": "管理公司的定期订阅。",
      "Gira as empresas associadas aos seus clientes.": "管理与客户关联的公司。",
      "Idioma": "语言",
      "Login": "登录",
      "Introduza o seu email": "输入电子邮件",
      "Introduza a sua palavra-passe": "输入密码",
      "Mostrar palavra-passe": "显示密码",
      "Mais controlo. Mais Eficiência. Um parceiro para o seu crescimento": "更多掌控，更高效率，助力业务成长。",
      "Dashboard | Finora": "仪表板 | Finora",
      "Facturas | Finora": "发票 | Finora",
      "Utilizadores e permissões | Finora": "用户和权限 | Finora",
      "Workflow | Finora": "工作流 | Finora",
      "Empresas | Finora": "公司 | Finora",
      "Clientes | Finora": "客户 | Finora",
      "Produtos | Finora": "产品 | Finora",
      "Pagamentos | Finora": "付款 | Finora",
      "Subscrições | Finora": "订阅 | Finora",
      "Relatórios | Finora": "报告 | Finora",
      "Logística | Finora": "物流 | Finora",
      "Opções | Finora": "设置 | Finora",
      "Login | Finora": "登录 | Finora",
      "Recuperar palavra-passe | Finora": "找回密码 | Finora",
      "Definir nova palavra-passe | Finora": "设置新密码 | Finora",
      "Consulte o seu email | Finora": "查看电子邮件 | Finora",
      "Imposto": "税费",
      "Logística": "物流",
      "Lembrar": "提醒",
      "Mantenha seu fluxo de caixa em movimento": "保持现金流畅通",
      "Mostrar": "显示",
      "Nome completo": "全名",
      "Nome do perfil": "角色名称",
      "Nota para o cliente": "客户备注",
      "Notificações": "通知",
      "Número da factura": "发票编号",
      "Opções": "设置",
      "Opções ou serviços": "设置或服务",
      "Outro serviço": "其他服务",
      "Pagamentos": "付款",
      "Palavra-passe": "密码",
      "Pendente": "待处理",
      "Perfil": "个人资料",
      "Perfis de acesso": "访问角色",
      "Preço unitário": "单价",
      "Produtos": "产品",
      "Quantidade": "数量",
      "Relatórios": "报告",
      "Resumo": "概览",
      "Resumo da faturação": "开票概览",
      "Saúde da colecção": "收款状况",
      "Seleccione um cliente": "选择客户",
      "Seleccionar idioma": "选择语言",
      "Subscrições": "订阅",
      "Tema claro": "浅色主题",
      "Tema escuro": "深色主题",
      "Total da factura": "发票总额",
      "Total de utilizadores": "用户总数",
      "Todas as Facturas": "所有发票",
      "Utilizador": "用户",
      "Utilizadores": "用户",
      "Utilizadores e permissões": "用户和权限",
      "Ver utilizador": "查看用户",
      "Vencido": "逾期",
      "Visualizar factura": "查看发票",
      "Workflow": "工作流",
      "Uma plataforma de contabilidade": "会计平台",
      "moderna, segura e acessível.": "现代、安全且易于使用。",
      "Simplifique a gestão. Potencie o seu negócio.": "简化管理，助力业务发展。",
      "Confiança": "信任",
      "Tudo num só lugar": "一站式管理",
      "Recuperar palavra-passe": "找回密码",
      "Entrar": "登录",
      "E-mail": "电子邮件",
    },
  };

  const localeNames = {
    "pt-AO": "Português",
    en: "English",
    fr: "Français",
    "zh-CN": "中文",
  };
  const pageLanguages = { "pt-AO": "pt-AO", en: "en", fr: "fr", "zh-CN": "zh-CN" };
  const language = languages.includes(localStorage.getItem(storageKeys.language))
    ? localStorage.getItem(storageKeys.language)
    : "pt-AO";
  const theme = localStorage.getItem(storageKeys.theme) === "dark" ? "dark" : "light";

  function translate(languageCode) {
    const dictionary = translations[languageCode];
    document.documentElement.lang = pageLanguages[languageCode];
    if (!dictionary) return;

    translateSubtree(document.body, dictionary);
    document.title = dictionary[document.title] || document.title;
    new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "characterData") translateSubtree(record.target, dictionary);
        for (const addedNode of record.addedNodes) translateSubtree(addedNode, dictionary);
      }
    }).observe(document.body, { childList: true, characterData: true, subtree: true });
  }

  function translateSubtree(root, dictionary) {
    if (root.nodeType === Node.TEXT_NODE) {
      const original = root.nodeValue.trim();
      if (dictionary[original] && dictionary[original] !== original) {
        root.nodeValue = root.nodeValue.replace(original, dictionary[original]);
      }
      return;
    }
    const simpleTextTags = "p,h1,h2,h3,h4,li,th,td,dt,dd,option";
    const phraseElements = [];
    if (root.nodeType === Node.ELEMENT_NODE && root.matches(simpleTextTags)) phraseElements.push(root);
    if (root.querySelectorAll) phraseElements.push(...root.querySelectorAll(simpleTextTags));
    for (const element of phraseElements) {
      if (![...element.childNodes].every((child) =>
        child.nodeType === Node.TEXT_NODE || (child.nodeType === Node.ELEMENT_NODE && child.tagName === "BR"),
      )) continue;
      const original = element.textContent.replace(/\s+/g, " ").trim();
      const translated = dictionary[original];
      if (translated) element.replaceChildren(document.createTextNode(translated));
    }

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const original = node.nodeValue.trim();
      const translated = dictionary[original];
      if (translated && translated !== original) {
        node.nodeValue = node.nodeValue.replace(original, translated);
      }
    }

    if (root.nodeType === Node.ELEMENT_NODE && root.matches("[placeholder], [aria-label], [title]")) {
      translateAttributes(root, dictionary);
    }
    if (root.querySelectorAll) {
      for (const element of root.querySelectorAll("[placeholder], [aria-label], [title]")) {
        translateAttributes(element, dictionary);
      }
    }
  }

  function translateAttributes(element, dictionary) {
    for (const attribute of ["placeholder", "aria-label", "title"]) {
      const value = element.getAttribute(attribute);
      if (value && dictionary[value]) element.setAttribute(attribute, dictionary[value]);
    }
  }

  function makeControls(includeAccountControls) {
    const controlBar = document.createElement("div");
    controlBar.className = "finora-controls";
    controlBar.innerHTML = `
      ${includeAccountControls ? `<div class="finora-control-anchor">
        <button class="finora-control-button finora-bell" type="button" aria-label="Notificações" aria-expanded="false" aria-controls="finoraNotifications">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>
          <span class="finora-notification-dot" hidden></span>
        </button>
        <section class="finora-popover finora-notifications" id="finoraNotifications" role="dialog" aria-label="Notificações" hidden>
          <h2 data-control-label="notifications">Notificações</h2>
          <div class="finora-notification-list"><p class="finora-empty">Não existem notificações novas.</p></div>
        </section>
      </div>` : ""}
      <button class="finora-control-button finora-theme" type="button" aria-label="Tema escuro" title="Tema escuro">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.6A8.5 8.5 0 0 1 8.4 3.8 8.5 8.5 0 1 0 20.2 15.6Z" /></svg>
      </button>
      <label class="finora-language-label">
        <span class="visually-hidden">Idioma</span>
        <select class="finora-language" aria-label="Seleccionar idioma">
          ${languages.map((code) => `<option value="${code}">${localeNames[code]}</option>`).join("")}
        </select>
      </label>
      ${includeAccountControls ? `<span class="finora-divider" aria-hidden="true"></span>
      <div class="finora-control-anchor">
        <button class="finora-control-button finora-user" type="button" aria-label="Perfil de Carlos Pacavira" aria-expanded="false" aria-controls="finoraUserMenu">CP</button>
        <section class="finora-popover finora-user-menu" id="finoraUserMenu" role="menu" aria-label="Perfil" hidden>
          <div class="finora-user-heading"><strong>Carlos Pacavira</strong><span>Administrador</span></div>
          <button type="button" class="finora-menu-action finora-view-user" role="menuitem">Ver utilizador</button>
          <a class="finora-menu-action finora-logout" role="menuitem">Terminar sessão</a>
        </section>
        <section class="finora-popover finora-profile-view" role="dialog" aria-label="Perfil do utilizador" hidden>
          <div class="finora-user-heading"><strong>Carlos Pacavira</strong><span>Administrador</span><span>carlos@standrews.ao</span></div>
          <button type="button" class="finora-menu-action finora-close-profile">Fechar</button>
        </section>
      </div>` : ""}`;
    return controlBar;
  }

  function installControls() {
    const topbar = document.querySelector(".dashboard-shell .topbar");
    const loginPage = document.querySelector(".login-layout");
    const angularApp = document.querySelector("app-root");
    const host = topbar || loginPage || angularApp;
    if (!host) return;

    const controlBar = makeControls(Boolean(topbar));
    if (topbar) {
      topbar.querySelectorAll(".notification-button, .top-avatar, .topbar-divider").forEach((el) => el.remove());
      topbar.append(controlBar);
    } else {
      controlBar.classList.add("finora-floating-controls");
      document.body.append(controlBar);
    }

    const logoutUrl = new URL("../Login/login.html", controlsScriptUrl);
    const logoutLink = controlBar.querySelector(".finora-logout");
    if (logoutLink) logoutLink.href = logoutUrl.href;
    controlBar.querySelector(".finora-language").value = language;
    document.documentElement.dataset.theme = theme;

    const themeButton = controlBar.querySelector(".finora-theme");
    const setThemeLabel = () => {
      const sourceLabel = document.documentElement.dataset.theme === "dark" ? "Tema claro" : "Tema escuro";
      const label = translations[controlBar.querySelector(".finora-language").value]?.[sourceLabel] ?? sourceLabel;
      themeButton.setAttribute("aria-label", label);
      themeButton.title = label;
    };
    setThemeLabel();

    themeButton.addEventListener("click", () => {
      const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = nextTheme;
      localStorage.setItem(storageKeys.theme, nextTheme);
      setThemeLabel();
    });

    controlBar.querySelector(".finora-language").addEventListener("change", (event) => {
      localStorage.setItem(storageKeys.language, event.currentTarget.value);
      window.location.reload();
    });

    const bell = controlBar.querySelector(".finora-bell");
    const notifications = controlBar.querySelector(".finora-notifications");
    const userButton = controlBar.querySelector(".finora-user");
    const userMenu = controlBar.querySelector(".finora-user-menu");
    const profileView = controlBar.querySelector(".finora-profile-view");
    const closeMenus = () => {
      if (notifications) notifications.hidden = true;
      if (userMenu) userMenu.hidden = true;
      if (profileView) profileView.hidden = true;
      bell?.setAttribute("aria-expanded", "false");
      userButton?.setAttribute("aria-expanded", "false");
    };
    const toggleMenu = (button, menu, otherMenu) => {
      const opening = menu.hidden;
      closeMenus();
      menu.hidden = !opening;
      button.setAttribute("aria-expanded", String(opening));
      otherMenu.hidden = true;
    };

    bell?.addEventListener("click", () => toggleMenu(bell, notifications, userMenu));
    userButton?.addEventListener("click", () => toggleMenu(userButton, userMenu, notifications));
    document.addEventListener("click", (event) => {
      if (!controlBar.contains(event.target)) closeMenus();
      const profileActions = event.target.closest(".user-profile > button");
      if (profileActions) {
        userButton.click();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenus();
    });

    controlBar.querySelector(".finora-view-user")?.addEventListener("click", () => {
      userMenu.hidden = true;
      profileView.hidden = false;
      userButton?.setAttribute("aria-expanded", "true");
    });
    controlBar.querySelector(".finora-close-profile")?.addEventListener("click", closeMenus);

    if (topbar) loadNotifications(controlBar);
    translate(language);
  }

  async function loadNotifications(controlBar) {
    const bell = controlBar.querySelector(".finora-bell");
    const dot = controlBar.querySelector(".finora-notification-dot");
    const list = controlBar.querySelector(".finora-notification-list");
    try {
      const response = await fetch("http://127.0.0.1:3001/api/v1/invoices?take=100&status=Vencido");
      if (!response.ok) throw new Error(`Notification request failed with HTTP ${response.status}`);
      const result = await response.json();
      const overdueInvoices = Array.isArray(result.data) ? result.data : [];
      dot.hidden = overdueInvoices.length === 0;
      bell.classList.toggle("has-notifications", overdueInvoices.length > 0);
      bell.setAttribute(
        "aria-label",
        overdueInvoices.length
          ? `${translations[language]?.["Notificações"] ?? "Notificações"}: ${overdueInvoices.length}`
          : translations[language]?.["Notificações"] ?? "Notificações",
      );
      if (overdueInvoices.length) {
        list.replaceChildren(
          ...overdueInvoices.map((invoice) => {
            const item = document.createElement("a");
            item.className = "finora-notification-item";
            item.href = "facturas.html";
            item.textContent = `${translations[language]?.["Factura vencida"] ?? "Factura vencida"}: ${invoice.invoiceNumber}`;
            return item;
          }),
        );
      }
    } catch (error) {
      console.warn("Finora notifications could not be loaded.", error);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installControls, { once: true });
  } else {
    installControls();
  }
})();
