import DeliveryProtocol from '../components/DeliveryProtocol';
import useSEO from '../hooks/useSEO';

const Methodology = () => {
  useSEO({
    title: 'Fiduciary Delivery Methodology | Shree Chamunda Associates',
    description: 'Explore our structured statutory execution framework for GST reconciliation, direct tax audits, and MCA corporate governance.',
  });

  return (
    <div className="methodology-page fade-in">
      <DeliveryProtocol />
    </div>
  );
};

export default Methodology;
