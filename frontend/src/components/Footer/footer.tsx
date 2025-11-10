const Footer = () => {
  return (
    <footer className="fixed bottom-0 left-0 w-full footer footer-center bg-orange-500 p-4 text-white">
      <aside>
        <p>
          Copyright © {new Date().getFullYear()} — All rights reserved by{" "}
          <span className="font-semibold">SenjaKost</span>
        </p>
      </aside>
    </footer>
  );
};

export default Footer;
