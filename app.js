(() => {
  const STORE = { cart: "psc-cart" };
  const supportPhone = "5548999992026";
  const supportEmail = "contato@passaportesc.com.br";
  const money = (value) => Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const getCart = () => read(STORE.cart, []);
  const cartTotal = (cart) => cart.reduce((total, item) => total + Number(item.price) * Number(item.qty), 0);

  const uiHost = document.querySelector("[data-shared-ui]");
  if (uiHost) uiHost.innerHTML = `
    <div class="overlay" data-overlay></div>
    <aside class="drawer" data-cart-drawer aria-label="Carrinho de compras"><div class="drawer-head"><h2>Seu carrinho</h2><button class="close-button" type="button" data-close aria-label="Fechar">×</button></div><div class="cart-items" data-cart-items></div><div class="drawer-footer"><div class="drawer-total"><span>Total</span><strong data-cart-total>R$ 0,00</strong></div><a class="button primary full" href="checkout.html">Finalizar compra</a></div></aside>
    <section class="modal" data-support-modal aria-label="Fale conosco"><div class="modal-head"><h2>Tire suas dúvidas</h2><button class="close-button" type="button" data-close aria-label="Fechar">×</button></div><form class="support-form" data-support-form><label>Assunto<select name="subject" required><option>Quero comprar meu passaporte</option><option>Quero ser parceiro</option><option>Preciso de suporte</option></select></label><label>Nome<input name="name" required></label><label>E-mail<input type="email" name="email" required></label><label>Telefone<input type="tel" name="phone" required></label><label>Mensagem<textarea name="message" required></textarea></label><div class="support-actions"><button class="button secondary" type="submit">E-mail</button><button class="button primary" type="button" data-send-whatsapp>WhatsApp</button></div></form></section>
    <button class="support-launcher" type="button" data-help-open> Dúvidas</button><a class="whatsapp-button" href="https://wa.me/${supportPhone}?text=Olá%2C%20quero%20comprar%20o%20Passaporte%20Santa%20Catarina." target="_blank" rel="noopener">W</a><p class="toast" data-toast role="status"></p>`;

  const header = document.querySelector("[data-header]");
  const menuButton = document.querySelector("[data-menu-button]");
  menuButton?.addEventListener("click", () => { const open = header.classList.toggle("menu-open"); menuButton.setAttribute("aria-expanded", String(open)); });
  document.querySelectorAll("[data-main-nav] a").forEach((link) => link.addEventListener("click", () => header?.classList.remove("menu-open")));

  const overlay = document.querySelector("[data-overlay]");
  const cartDrawer = document.querySelector("[data-cart-drawer]");
  const supportModal = document.querySelector("[data-support-modal]");
  const toast = document.querySelector("[data-toast]");
  const hidePanels = () => { overlay?.classList.remove("open"); cartDrawer?.classList.remove("open"); supportModal?.classList.remove("open"); };
  const showPanel = (panel) => { hidePanels(); overlay?.classList.add("open"); panel?.classList.add("open"); };
  const notify = (text) => { if (!toast) return; toast.textContent = text; toast.classList.add("show"); clearTimeout(notify.timer); notify.timer = setTimeout(() => toast.classList.remove("show"), 2600); };
  overlay?.addEventListener("click", hidePanels);
  document.querySelectorAll("[data-close]").forEach((button) => button.addEventListener("click", hidePanels));
  document.querySelectorAll("[data-cart-open]").forEach((button) => button.addEventListener("click", () => showPanel(cartDrawer)));
  document.querySelectorAll("[data-help-open]").forEach((button) => button.addEventListener("click", () => showPanel(supportModal)));

  const setCart = (cart) => { write(STORE.cart, cart); renderCart(); renderCheckout(); };
  function renderCart() {
    const cart = getCart();
    document.querySelectorAll("[data-cart-count]").forEach((counter) => counter.textContent = cart.reduce((sum, item) => sum + item.qty, 0));
    const container = document.querySelector("[data-cart-items]");
    const total = document.querySelector("[data-cart-total]");
    if (total) total.textContent = money(cartTotal(cart));
    if (!container) return;
    container.innerHTML = cart.length ? cart.map((item) => `<article class="cart-item"><div><strong>${item.name}</strong><div class="quantity"><button type="button" data-change="${item.id}" data-step="-1">−</button><span>${item.qty}</span><button type="button" data-change="${item.id}" data-step="1">+</button></div></div><div><strong>${money(item.price * item.qty)}</strong><button type="button" class="remove" data-remove="${item.id}">Remover</button></div></article>`).join("") : `<p class="cart-empty">Seu carrinho está vazio.</p>`;
  }
  document.querySelectorAll("[data-add-cart]").forEach((button) => button.addEventListener("click", () => { const cart = getCart(); const id = button.dataset.id; const existing = cart.find((item) => item.id === id); if (existing) existing.qty += 1; else cart.push({ id, name: button.dataset.name, price: Number(button.dataset.price), qty: 1 }); setCart(cart); notify("Adicionado ao carrinho."); showPanel(cartDrawer); }));
  document.querySelector("[data-cart-items]")?.addEventListener("click", (event) => { const change = event.target.closest("[data-change]"); const remove = event.target.closest("[data-remove]"); let cart = getCart(); if (change) { const item = cart.find((entry) => entry.id === change.dataset.change); if (item) item.qty += Number(change.dataset.step); cart = cart.filter((entry) => entry.qty > 0); setCart(cart); } if (remove) setCart(cart.filter((entry) => entry.id !== remove.dataset.remove)); });

  const supportForm = document.querySelector("[data-support-form]");
  const supportText = () => { const data = Object.fromEntries(new FormData(supportForm)); return `Assunto: ${data.subject}\nNome: ${data.name}\nE-mail: ${data.email}\nTelefone: ${data.phone}\n\nMensagem:\n${data.message}`; };
  supportForm?.addEventListener("submit", (event) => { event.preventDefault(); if (!supportForm.reportValidity()) return; const subject = supportForm.elements.subject.value; location.href = `mailto:${supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(supportText())}`; });
  document.querySelector("[data-send-whatsapp]")?.addEventListener("click", () => { if (!supportForm.reportValidity()) return; open(`https://wa.me/${supportPhone}?text=${encodeURIComponent(supportText())}`, "_blank", "noopener"); });

  function renderCheckout() {
    const items = document.querySelector("[data-checkout-items]");
    if (!items) return;
    const cart = getCart();
    items.innerHTML = cart.length ? cart.map((item) => `<div class="checkout-item"><span>${item.name}<small>Quantidade: ${item.qty}</small></span><strong>${money(item.price * item.qty)}</strong></div>`).join("") : `<p class="cart-empty">Nenhum produto no carrinho.</p>`;
    document.querySelector("[data-checkout-subtotal]").textContent = money(cartTotal(cart));
    document.querySelector("[data-checkout-total]").textContent = money(cartTotal(cart));
  }

  const cepInput = document.querySelector("[data-cep]");
  cepInput?.addEventListener("blur", async () => {
    const feedback = document.querySelector("[data-cep-feedback]");
    const cep = cepInput.value.replace(/\D/g, "");
    if (cep.length !== 8) { feedback.textContent = "CEP inválido. Use 8 números."; return; }
    feedback.textContent = "Buscando endereço...";
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await response.json();
      if (data.erro) throw new Error("CEP não encontrado");
      document.querySelector("[data-address]").value = data.logradouro || "";
      document.querySelector("[data-district]").value = data.bairro || "";
      document.querySelector("[data-city]").value = data.localidade || "";
      document.querySelector("[data-state]").value = data.uf || "";
      feedback.textContent = "Endereço preenchido pelo ViaCEP.";
      document.querySelector('[name="number"]')?.focus();
    } catch (error) { feedback.textContent = "Não foi possível consultar o CEP. Preencha manualmente."; }
  });


  document.querySelectorAll('input[name="paymentMethod"]').forEach((input) => {
    input.addEventListener("change", () => {
      document.querySelectorAll("[data-payment-panel]").forEach((panel) => {
        panel.classList.toggle("active", panel.dataset.paymentPanel === input.value);
      });
    });
  });

  const checkoutForm = document.querySelector("[data-checkout-form]");
  checkoutForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const cart = getCart();
    if (!cart.length) return notify("Adicione um produto antes de finalizar.");
    if (!checkoutForm.reportValidity()) return;
    const payButton = document.querySelector("[data-pay-button]");
    const status = document.querySelector("#payment-status");
    payButton.disabled = true; payButton.textContent = "Finalizando pedido..."; status.classList.add("visible"); status.textContent = "Processando pagamento demonstrativo...";
    const customer = Object.fromEntries(new FormData(checkoutForm));
    const orderId = `PSC-${Date.now()}`;
    localStorage.setItem("psc-last-order", JSON.stringify({ id: orderId, items: cart, customer, total: cartTotal(cart), prototype: true }));
    setTimeout(() => {
      status.textContent = "Pedido criado no modo protótipo. Redirecionando...";
      location.href = "sucesso.html";
    }, 900);
  });
  renderCart(); renderCheckout();
})();
