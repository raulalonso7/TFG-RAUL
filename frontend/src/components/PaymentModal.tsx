import React from 'react';
import PayPalButton from './PayPalButton';
import '../assets/styles/PaymentModal.css';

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

interface PaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    amount: number;
    productTitle: string;
    onPaymentSuccess: (details: PayPalPaymentDetails) => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({
    isOpen,
    onClose,
    amount,
    productTitle,
    onPaymentSuccess
}) => {
    if (!isOpen) return null;

    const handlePaymentSuccess = (details: PayPalPaymentDetails) => {
        onPaymentSuccess(details);
        onClose();
    };

    const handlePaymentError = (error: Error) => {
        console.error('Error en el pago:', error);
        alert('Ha ocurrido un error durante el proceso de pago. Por favor, inténtelo de nuevo.');
    };

    const handlePaymentCancel = () => {
        alert('Pago cancelado');
        onClose();
    };

    return (
        <div className="payment-modal-overlay">
            <div className="payment-modal">
                <button className="close-button" onClick={onClose}>×</button>
                <h2>Completar Compra</h2>
                <div className="payment-details">
                    <h3>{productTitle}</h3>
                    <p className="amount">Total: {amount.toFixed(2)} €</p>
                </div>
                <div className="paypal-container">
                    <PayPalButton
                        amount={amount}
                        onSuccess={handlePaymentSuccess}
                        onError={handlePaymentError}
                        onCancel={handlePaymentCancel}
                    />
                </div>
            </div>
        </div>
    );
};

export default PaymentModal; 