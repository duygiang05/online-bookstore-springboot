import { createContext, useContext, useState, useCallback } from 'react';

const ModalContext = createContext(null);

export function ModalProvider({ children }) {
    const [modal, setModal] = useState(null); // { message, title, type, onConfirm, onCancel }

    const showAlert = useCallback((message, title = 'Thông báo') => {
        return new Promise((resolve) => {
            setModal({
                title,
                message,
                type: 'alert',
                onConfirm: () => {
                    setModal(null);
                    resolve(true);
                }
            });
        });
    }, []);

    const showConfirm = useCallback((message, title = 'Xác nhận') => {
        return new Promise((resolve) => {
            setModal({
                title,
                message,
                type: 'confirm',
                onConfirm: () => {
                    setModal(null);
                    resolve(true);
                },
                onCancel: () => {
                    setModal(null);
                    resolve(false);
                }
            });
        });
    }, []);

    return (
        <ModalContext.Provider value={{ showAlert, showConfirm }}>
            {children}
            {modal && (
                <div className="modal-overlay">
                    <div className="modal-box">
                        <div className="modal-header">
                            <h3>{modal.title}</h3>
                        </div>
                        <div className="modal-body">
                            <p>{modal.message}</p>
                        </div>
                        <div className="modal-footer">
                            {modal.type === 'confirm' && (
                                <button type="button" className="btn btn-outline" onClick={modal.onCancel}>
                                    Hủy
                                </button>
                            )}
                            <button type="button" className="btn btn-primary" onClick={modal.onConfirm}>
                                Xác nhận
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </ModalContext.Provider>
    );
}

export function useModal() {
    const context = useContext(ModalContext);
    if (!context) {
        throw new Error('useModal must be used within ModalProvider');
    }
    return context;
}
