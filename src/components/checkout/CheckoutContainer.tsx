'use client';

import React, { useState } from 'react';
import AddressForm, { type AddressData } from './AddressForm';
import ShippingOptions, { type CourierOption, DEFAULT_COURIERS } from './ShippingOptions';
import PaymentOptions, { PAYMENT_METHODS, type PaymentMethodOption } from './PaymentOptions';
import OrderSummary from './OrderSummary';

interface CheckoutContainerProps {
  items: any[];
}

export default function CheckoutContainer({ items }: CheckoutContainerProps) {
  const [address, setAddress] = useState<AddressData>({
    receiverName: '',
    phone: '',
    street: '',
    provinceId: '',
    provinceName: '',
    cityId: '',
    cityName: '',
    subdistrictId: '',
    subdistrictName: '',
    postalCode: '',
    saveAddress: true,
  });

  const [selectedCourier, setSelectedCourier] = useState<CourierOption>(
    DEFAULT_COURIERS[0]
  );

  const [selectedPayment, setSelectedPayment] = useState<PaymentMethodOption>(
    PAYMENT_METHODS[0]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      <div className="space-y-8">
        <AddressForm value={address} onChange={setAddress} />
        <ShippingOptions
          selectedCourierId={selectedCourier.id}
          onSelectCourier={setSelectedCourier}
          destinationProvinceId={address.provinceId}
        />
        <PaymentOptions
          selectedMethodId={selectedPayment.id}
          onSelectMethod={setSelectedPayment}
        />
      </div>
      <div>
        <OrderSummary
          items={items}
          address={address}
          courier={selectedCourier}
          paymentMethod={selectedPayment}
        />
      </div>
    </div>
  );
}
