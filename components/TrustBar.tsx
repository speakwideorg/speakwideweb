export default function TrustBar() {
  const items = [
    '🎥 Video Remote (VRI)',
    '📞 Over-the-Phone (OPI)',
    '📍 On-Site',
    '⚖️ Legal · Medical · Business',
    '🌎 Serving FL · CA · TX · NY',
    '📞 305-330-8071',
  ];

  return (
    <div className='sw-trust'>
      <div className='sw-trust-inner'>
        {items.map(item => (
          <div key={item} className='sw-trust-item'>
            {item.startsWith('📞') ? (
              <a href='tel:+13053308071' style={{ color: 'inherit' }}>
                {item}
              </a>
            ) : (
              item
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
