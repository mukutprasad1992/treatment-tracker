import styles from './Breadcrumbs.module.css';

const breadcrumbItems = [
  "Onboard Patient",
  "Order Drug",
  "Finalize Drug Order",
  "Approve Drug Order",
  "Book Sample Shipment",
  "Collect Sample",
  "Ship Sample",
  "Manufacture Drug",
  "Book Drug Shipment",
  "Ship Drug",
  "Infuse"
];

const Breadcrumb = ({ activeIndex, onBreadcrumbClick }: any) => {
  return (
    <nav
      style={{ border: '4px solid', borderColor: 'white' }}
      className={styles.breadcrumbs}>
      {breadcrumbItems.map((item, index) => (
        <span
          key={item}
          className={`${styles.breadcrumbs__item} ${index === activeIndex ? styles.isActive : ''}`}
          onClick={() => onBreadcrumbClick(index)}
        >
          <div style={{marginLeft:'2em'}}>{item}</div>
        </span>
      ))}
    </nav>
  );
};

export default Breadcrumb;
