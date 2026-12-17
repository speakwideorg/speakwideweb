export default function TrustBar() {
  const items = [
    '✅ HIPAA Compliant',
    '⚖️ Title VI Certified',
    '🦺 OSHA Ready',
    '🔒 GDPR & CCPA Protected',
    '🌎 Serving FL · CA · TX · NY',
    '📞 305-330-8071',
  ];

  return (
    <div className='sw-trust'>
      <div className='sw-trust-inner'>
        {items.map(item => (
          <div key={item} className='sw-trust-item'>
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}
