import "./Logo.css";
import logoImage from "../../assets/brand/corte-logo.png";

function Logo({ size = "medium", className = "" }) {
  return (
    <span className={`logo logo--${size} ${className}`.trim()} aria-label="CORTE">
      <img className="logo__image" src={logoImage} alt="CORTE" />
    </span>
  );
}

export default Logo;
