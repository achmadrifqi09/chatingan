(function () {
  const script = document.currentScript;
  const token = script.getAttribute('data-token');
  const baseUrl = script.getAttribute('data-base-url') || window.location.origin;

  if (!token) {
    console.error('Chatingan: Missing data-token attribute');
    return;
  }

  // Create Chat Button
  const button = document.createElement('div');
  button.id = 'chatingan-trigger';
  button.innerHTML = '🤖';
  Object.assign(button.style, {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    width: '60px',
    height: '60px',
    backgroundColor: '#2563eb',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '24px',
    color: 'white',
    cursor: 'pointer',
    boxShadow: '0 10px 25px -5px rgba(37, 99, 235, 0.4)',
    zIndex: '999999',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  });

  button.onmouseover = () => {
    button.style.transform = 'scale(1.1) translateY(-5px)';
  };
  button.onmouseout = () => {
    button.style.transform = 'scale(1) translateY(0)';
  };

  // Create Chat Container
  const container = document.createElement('div');
  container.id = 'chatingan-container';
  Object.assign(container.style, {
    position: 'fixed',
    bottom: '90px',
    right: '20px',
    width: '380px',
    height: '600px',
    maxWidth: 'calc(100vw - 40px)',
    maxHeight: 'calc(100vh - 120px)',
    backgroundColor: '#020617',
    borderRadius: '20px',
    overflow: 'hidden',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    zIndex: '999999',
    display: 'none',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    transition: 'all 0.3s ease',
    opacity: '0',
    transform: 'translateY(20px)',
  });

  const iframe = document.createElement('iframe');
  iframe.src = `${baseUrl}/embed/chat?token=${token}`;
  Object.assign(iframe.style, {
    width: '100%',
    height: '100%',
    border: 'none',
  });

  container.appendChild(iframe);
  document.body.appendChild(button);
  document.body.appendChild(container);

  let isOpen = false;

  button.onclick = () => {
    isOpen = !isOpen;
    if (isOpen) {
      container.style.display = 'block';
      setTimeout(() => {
        container.style.opacity = '1';
        container.style.transform = 'translateY(0)';
      }, 10);
      button.innerHTML = '×';
    } else {
      container.style.opacity = '0';
      container.style.transform = 'translateY(20px)';
      setTimeout(() => {
        container.style.display = 'none';
      }, 300);
      button.innerHTML = '🤖';
    }
  };
})();
