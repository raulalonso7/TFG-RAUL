//Importaciones
import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { adminService, AdminUser, AdminProduct, AdminTransaction } from '../services/adminService';
import '../assets/styles/AdminPanel.css';



//Componente admin panel
const AdminPanel: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    
    // Estados para manejar toda la info
    const [pestanaActual, setPestanaActual] = useState<string>('users');
    const [usuarios, setUsuarios] = useState<AdminUser[]>([]);
    const [productos, setProductos] = useState<AdminProduct[]>([]);
    const [transacciones, setTransacciones] = useState<AdminTransaction[]>([]);
    const [cargando, setCargando] = useState<boolean>(true);
    const [mostrarVentana, setMostrarVentana] = useState<boolean>(false);
    const [tipoVentana, setTipoVentana] = useState<string>('');
    const [datosEditar, setDatosEditar] = useState<AdminUser | AdminProduct | null>(null);




    // Verificar que solo admins puedan entrar
    useEffect(() => {
        if (!user || user.rol !== 'admin') {
            navigate('/');
            return;
        }
        cargarUsuarios();
    }, [user, navigate]);

    // Cargar usuarios
    const cargarUsuarios = async () => {
        try {
            setCargando(true);
            const data = await adminService.getUsers();
            setUsuarios(data);
        } catch {
            alert('Error cargando usuarios');
        } finally {
            setCargando(false);
        }
    };

    // Cargar productos
    const cargarProductos = async () => {
        try {
            setCargando(true);
            const data = await adminService.getProducts();
            setProductos(data);
        } catch {
            alert('Error cargando productos');
        } finally {
            setCargando(false);
        }
    };

    // Cargar transacciones
    const cargarTransacciones = async () => {
        try {
            setCargando(true);
            const data = await adminService.getTransactions();
            setTransacciones(data);
        } catch {
            alert('Error cargando transacciones');
        } finally {
            setCargando(false);
        }
    };

    // Cambiar de pestaña
    const cambiarPestana = (pestana: string) => {
        setPestanaActual(pestana);
        
        if (pestana === 'users') {
            cargarUsuarios();
        } else if (pestana === 'products') {
            cargarProductos();
        } else if (pestana === 'transactions') {
            cargarTransacciones();
        }
    };

    // Eliminar usuario
    const borrarUsuario = async (usuarioId: number) => {
        if (window.confirm('¿Seguro que quieres borrar este usuario?')) {
            try {
                await adminService.deleteUser(usuarioId);
                setUsuarios(usuarios.filter(u => u.id !== usuarioId));
            } catch {
                alert('Error eliminando usuario');
            }
        }
    };

    // Eliminar producto
    const borrarProducto = async (productoId: number) => {
        if (window.confirm('¿Seguro que quieres borrar este producto?')) {
            try {
                await adminService.deleteProduct(productoId);
                setProductos(productos.filter(p => p.id !== productoId));
            } catch {
                alert('Error eliminando producto');
            }
        }
    };

    // Abrir ventana para editar
    const abrirVentanaEditar = (tipo: string, datos: AdminUser | AdminProduct) => {
        setTipoVentana(tipo);
        setDatosEditar(datos);
        setMostrarVentana(true);
    };

    // Cerrar ventana
    const cerrarVentana = () => {
        setMostrarVentana(false);
        setTipoVentana('');
        setDatosEditar(null);
    };

    // Guardar cambios
    const guardarCambios = async (nuevosDatos: AdminUser | AdminProduct) => {
        try {
            if (tipoVentana === 'user') {
                const datosUsuario = nuevosDatos as AdminUser;
                await adminService.updateUser(datosUsuario.id, datosUsuario);
                setUsuarios(usuarios.map(u => u.id === datosUsuario.id ? datosUsuario : u));
            } else if (tipoVentana === 'product') {
                const datosProducto = nuevosDatos as AdminProduct;
                await adminService.updateProduct(datosProducto.id, datosProducto);
                setProductos(productos.map(p => p.id === datosProducto.id ? datosProducto : p));
            }
            cerrarVentana();
        } catch {
            alert('Error guardando cambios');
        }
    };

    if (cargando && pestanaActual === 'users') {
        return <div>Cargando...</div>;
    }

    return (
        <div className="panel-administrador">
            <div className="cabecera-admin">
                <h1>Panel de Admin</h1>
                <p>Hola {user?.nombre}!</p>
            </div>

            <div className="nav-administrador">
                <button 
                    className={pestanaActual === 'users' ? 'active' : ''}
                    onClick={() => cambiarPestana('users')}
                >
                    Usuarios
                </button>
                <button 
                    className={pestanaActual === 'products' ? 'active' : ''}
                    onClick={() => cambiarPestana('products')}
                >
                    Productos
                </button>
                <button 
                    className={pestanaActual === 'transactions' ? 'active' : ''}
                    onClick={() => cambiarPestana('transactions')}
                >
                    Ventas
                </button>
            </div>

            <div className="content-area">
                {/* Sección usuarios */}
                {pestanaActual === 'users' && (
                    <div className="users-section">
                        <h2>Gestión de Usuarios</h2>
                        {cargando ? (
                            <div>Cargando usuarios...</div>
                        ) : (
                            <div className="table-wrapper">
                                <table className="datos-tabla">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Nombre</th>
                                            <th>Email</th>
                                            <th>Rol</th>
                                            <th>Registro</th>
                                            <th>Productos</th>
                                            <th>Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {usuarios.map(usuario => (
                                            <tr key={usuario.id}>
                                                <td>{usuario.id}</td>
                                                <td>{usuario.nombre}</td>
                                                <td>{usuario.email}</td>
                                                <td>
                                                    <span className="etiqueta">
                                                        {usuario.rol}
                                                    </span>
                                                </td>
                                                <td>{usuario.fecha_registro.split('T')[0]}</td>
                                                <td>{usuario.total_productos}</td>
                                                <td>
                                                    <button 
                                                        onClick={() => abrirVentanaEditar('user', usuario)}
                                                        className="button-base button-editar"
                                                    >
                                                        Editar
                                                    </button>
                                                    <button 
                                                        onClick={() => borrarUsuario(usuario.id)}
                                                        className="button-base button-borrar"
                                                    >
                                                        Borrar
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* Sección productos */}
                {pestanaActual === 'products' && (
                    <div className="products-section">
                        <h2>Gestión de Productos</h2>
                        {cargando ? (
                            <div>Cargando productos...</div>
                        ) : (
                            <div className="table-wrapper">
                                <table className="datos-tabla">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Título</th>
                                            <th>Precio</th>
                                            <th>Categoría</th>
                                            <th>Estado</th>
                                            <th>Tipo</th>
                                            <th>Vendedor</th>
                                            <th>Fecha</th>
                                            <th>Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {productos.map(producto => (
                                            <tr key={producto.id}>
                                                <td>{producto.id}</td>
                                                <td>{producto.titulo}</td>
                                                <td>{(producto.precio_actual || producto.precio).toFixed(2)}€</td>
                                                <td>{producto.categoria}</td>
                                                <td>
                                                    <span className="etiqueta">
                                                        {producto.estado}
                                                    </span>
                                                </td>
                                                <td>{producto.tipo_venta}</td>
                                                <td>{producto.vendedor_nombre}</td>
                                                <td>{producto.fecha_publicacion.split('T')[0]}</td>
                                                <td>
                                                    <button 
                                                        onClick={() => abrirVentanaEditar('product', producto)}
                                                        className="button-base button-editar"
                                                    >
                                                        Editar
                                                    </button>
                                                    <button 
                                                        onClick={() => borrarProducto(producto.id)}
                                                        className="button-base button-borrar"
                                                    >
                                                        Borrar
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* Sección transacciones */}
                {pestanaActual === 'transactions' && (
                    <div className="transactions-section">
                        <h2>Historial de Ventas</h2>
                        {cargando ? (
                            <div>Cargando ventas...</div>
                        ) : (
                            <div className="table-wrapper">
                                <table className="datos-tabla">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Producto</th>
                                            <th>Precio</th>
                                            <th>Fecha</th>
                                            <th>Vendedor</th>
                                            <th>Categoría</th>
                                            <th>Tipo</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {transacciones.map(venta => (
                                            <tr key={venta.id}>
                                                <td>{venta.id}</td>
                                                <td>{venta.titulo}</td>
                                                <td>{venta.precio.toFixed(2)}€</td>
                                                <td>{venta.fecha_venta.split('T')[0]}</td>
                                                <td>{venta.vendedor_nombre}</td>
                                                <td>{venta.categoria}</td>
                                                <td>{venta.tipo_venta}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Ventana para editar */}
            {mostrarVentana && datosEditar && (
                <VentanaEditar
                    tipo={tipoVentana}
                    datos={datosEditar}
                    guardar={guardarCambios}
                    cerrar={cerrarVentana}
                />
            )}
        </div>
    );
};

// Props ventana
interface PropsVentana {
    tipo: string;
    datos: AdminUser | AdminProduct;
    guardar: (datos: AdminUser | AdminProduct) => void;
    cerrar: () => void;
}

// Ventana editar
const VentanaEditar: React.FC<PropsVentana> = ({ tipo, datos, guardar, cerrar }) => {
    const [formulario, setFormulario] = useState<AdminUser | AdminProduct>(datos);

    const cambiarCampo = (campo: string, valor: string | number) => {
        setFormulario({ ...formulario, [campo]: valor });
    };

    const enviarForm = (e: React.FormEvent) => {
        e.preventDefault();
        guardar(formulario);
    };

    return (
        <div className="ventana-fondo" onClick={cerrar}>
            <div className="ventana-caja" onClick={(e) => e.stopPropagation()}>
                <h3>Editar {tipo === 'user' ? 'Usuario' : 'Producto'}</h3>
                <form onSubmit={enviarForm}>
                    {tipo === 'user' ? (
                        <>
                            <div className="input-group">
                                <label>Nombre:</label>
                                <input
                                    type="text"
                                    value={(formulario as AdminUser).nombre}
                                    onChange={(e) => cambiarCampo('nombre', e.target.value)}
                                    required
                                />
                            </div>
                            <div className="input-group">
                                <label>Email:</label>
                                <input
                                    type="email"
                                    value={(formulario as AdminUser).email}
                                    onChange={(e) => cambiarCampo('email', e.target.value)}
                                    required
                                />
                            </div>
                            <div className="input-group">
                                <label>Rol:</label>
                                <select
                                    value={(formulario as AdminUser).rol}
                                    onChange={(e) => cambiarCampo('rol', e.target.value)}
                                >
                                    <option value="comprador">Comprador</option>
                                    <option value="vendedor">Vendedor</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="input-group">
                                <label>Título:</label>
                                <input
                                    type="text"
                                    value={(formulario as AdminProduct).titulo}
                                    onChange={(e) => cambiarCampo('titulo', e.target.value)}
                                    required
                                />
                            </div>
                            <div className="input-group">
                                <label>Descripción:</label>
                                <textarea
                                    value={(formulario as AdminProduct).descripcion}
                                    onChange={(e) => cambiarCampo('descripcion', e.target.value)}
                                    required
                                />
                            </div>
                            <div className="input-group">
                                <label>Precio:</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={(formulario as AdminProduct).precio}
                                    onChange={(e) => cambiarCampo('precio', parseFloat(e.target.value))}
                                    required
                                />
                            </div>
                            <div className="input-group">
                                <label>Categoría:</label>
                                <select
                                    value={(formulario as AdminProduct).categoria}
                                    onChange={(e) => cambiarCampo('categoria', e.target.value)}
                                >
                                    <option value="arte">Arte</option>
                                    <option value="ropa">Ropa</option>
                                    <option value="calzado">Calzado</option>
                                    <option value="joyeria">Joyería</option>
                                    <option value="coleccionismo">Coleccionismo</option>
                                </select>
                            </div>
                            <div className="input-group">
                                <label>Estado:</label>
                                <select
                                    value={(formulario as AdminProduct).estado}
                                    onChange={(e) => cambiarCampo('estado', e.target.value)}
                                >
                                    <option value="disponible">Disponible</option>
                                    <option value="vendido">Vendido</option>
                                </select>
                            </div>
                        </>
                    )}
                    
                    <div className="ventana-botones">
                        <button type="submit" className="button-base button-guardar">Guardar</button>
                        <button type="button" onClick={cerrar} className="button-base button-cancelar">Cancelar</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminPanel; 