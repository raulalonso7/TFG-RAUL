import React from 'react';
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';

interface PayPalPaymentDetails {
    id: string;
    status: string;
    purchase_units: Array<{
        amount: {
            currency_code: string;
            value: string;
        };
    }>;
}

interface PayPalButtonProps {
    amount: number;
    onSuccess: (details: PayPalPaymentDetails) => void;
    onError: (error: Error) => void;
    onCancel: () => void;
}

const PayPalButton: React.FC<PayPalButtonProps> = ({ amount, onSuccess, onError, onCancel }) => {
    const initialOptions = {
        clientId: import.meta.env.VITE_PAYPAL_CLIENT_ID,
        currency: "EUR",
        intent: "capture"
    };

    if (!initialOptions.clientId) {
        console.error('PayPal Client ID no encontrado en las variables de entorno');
        return <div>Error: Configuración de PayPal no disponible</div>;
    }

    return (
        <PayPalScriptProvider options={initialOptions}>
            <PayPalButtons
                style={{ layout: "vertical" }}
                createOrder={(_, actions) => {
                    console.log('🔄 Creando orden de PayPal para:', amount, 'EUR');
                    return actions.order.create({
                        intent: "CAPTURE",
                        purchase_units: [
                            {
                                amount: {
                                    value: amount.toString(),
                                    currency_code: "EUR"
                                }
                            }
                        ]
                    });
                }}
                onApprove={async (_, actions) => {
                    console.log('✅ Pago aprobado por el usuario');
                    try {
                        if (actions.order) {
                            const details = await actions.order.capture();
                            console.log('✅ Pago capturado exitosamente:', details);
                            onSuccess(details as PayPalPaymentDetails);
                        }
                    } catch (error) {
                        console.error('❌ Error al capturar el pago:', error);
                        onError(new Error('Error al procesar el pago en PayPal'));
                    }
                }}
                onError={(err) => {
                    console.error('❌ Error en PayPal:', err);
                    onError(new Error(typeof err === 'string' ? err : 'Error en el pago con PayPal'));
                }}
                onCancel={() => {
                    console.log('❌ Pago cancelado por el usuario');
                    onCancel();
                }}
            />
        </PayPalScriptProvider>
    );
};

export default PayPalButton; 