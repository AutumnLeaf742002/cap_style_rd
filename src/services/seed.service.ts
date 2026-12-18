
import { getHash } from "../helpers/get-hash.helper"
import { toDecimal } from "../helpers/to-decimal.helper"
import { db } from "../prisma/db"

// ==================================================
// HELPERS
// ==================================================

async function getOrCreate<T>(
    find: () => Promise<T | null | undefined>,
    create: () => Promise<T>
): Promise<T> {
    const existing = await find()

    if (existing) {
        return existing
    }

    return create()
}

const dateTimeAgo = (days: number): Date => {
    const date = new Date()
    date.setDate(date.getDate() - days)
    return date
}

const dateTimeFromNow = (days: number): Date => {
    const date = new Date()
    date.setDate(date.getDate() + days)
    return date
}

// PostgreSQL Date se representa como YYYY-MM-DD.
const dateOnlyFromNow = (days: number): string => {
    return dateTimeFromNow(days).toISOString().slice(0, 10)
}

// Tipos para los datos JSON de auditoría.
type SeedJsonValue =
    | string
    | number
    | boolean
    | null
    | SeedJsonValue[]
    | { [key: string]: SeedJsonValue }

type SeedJsonObject = {
    [key: string]: SeedJsonValue
}

interface AuditSeed {
    user: {
        id_usuario: bigint
    }
    action: string
    entity: string
    record: string
    previous: SeedJsonObject | null
    next: SeedJsonObject
}

// ==================================================
// SEED PRINCIPAL
// ==================================================

export const seedService = async () => {

    // --------------------------------------------------
    // Usuarios de demostración
    // --------------------------------------------------

    const usersSeed = [
        {
            nombres: "Alexis",
            apellidos: "Perez",
            correo: "admin@capstyle.test",
            password: "Admin123!",
            rol: "ADMIN"
        },
        {
            nombres: "Carlos",
            apellidos: "Rodriguez",
            correo: "empleado@capstyle.test",
            password: "Empleado123!",
            rol: "VENTAS"
        },
        {
            nombres: "Maria",
            apellidos: "Garcia",
            correo: "maria@capstyle.test",
            password: "Cliente123!",
            rol: "CLIENTE"
        },
        {
            nombres: "Juan",
            apellidos: "Martinez",
            correo: "juan@capstyle.test",
            password: "Cliente123!",
            rol: "CLIENTE"
        },
        {
            nombres: "Laura",
            apellidos: "Sanchez",
            correo: "laura@capstyle.test",
            password: "Cliente123!",
            rol: "CLIENTE"
        }
    ]

    const usersWithHash = await Promise.all(
        usersSeed.map(async ({ password, ...user }) => ({
            ...user,
            hash_contrasena: await getHash(password)
        }))
    )

    // ==================================================
    // TRANSACCION
    // ==================================================

    return db.transaction(async (tx) => {

        // ==================================================
        // 1. ROLES
        // ==================================================

        const rolesSeed = [
            {
                nombre_rol: "Cliente",
                codigo: "CLIENTE",
                descripcion: "Cliente de la plataforma"
            },
            {
                nombre_rol: "Ventas",
                codigo: "VENTAS",
                descripcion: "Gestiona clientes y cotizaciones"
            },
            {
                nombre_rol: "Diseño",
                codigo: "DISENO",
                descripcion: "Gestiona y revisa diseños personalizados"
            },
            {
                nombre_rol: "Producción",
                codigo: "PRODUCCION",
                descripcion: "Gestiona la fabricación y personalización de productos"
            },
            {
                nombre_rol: "Administrador",
                codigo: "ADMIN",
                descripcion: "Control total del sistema"
            }
        ]

        const roleIds: Record<string, number> = {}

        for (const role of rolesSeed) {

            const savedRole = await tx.orm.public.Role.upsert({
                create: {
                    nombre_rol: role.nombre_rol,
                    codigo: role.codigo,
                    descripcion: role.descripcion,
                    activo: true
                },
                update: {
                    nombre_rol: role.nombre_rol,
                    descripcion: role.descripcion,
                    activo: true
                },
                conflictOn: {
                    codigo: role.codigo
                }
            })

            roleIds[role.codigo] = savedRole.id_rol
        }

        // ==================================================
        // 2. USUARIOS
        // ==================================================

        const users = []

        for (const user of usersWithHash) {

            const id_rol = roleIds[user.rol]

            if (id_rol === undefined) {
                throw new Error(`Rol no encontrado: ${user.rol}`)
            }

            const savedUser = await tx.orm.public.User.upsert({
                create: {
                    nombres: user.nombres,
                    apellidos: user.apellidos,
                    correo: user.correo,
                    hash_contrasena: user.hash_contrasena,
                    id_rol,
                    estado_cuenta: "activo",
                    correo_verificado: true
                },
                update: {
                    nombres: user.nombres,
                    apellidos: user.apellidos,
                    hash_contrasena: user.hash_contrasena,
                    id_rol,
                    estado_cuenta: "activo",
                    correo_verificado: true
                },
                conflictOn: {
                    correo: user.correo
                }
            })

            users.push(savedUser)
        }

        const admin = users[0]
        const employee = users[1]
        const customer1 = users[2]
        const customer2 = users[3]
        const customer3 = users[4]

        // ==================================================
        // 3. DIRECCIONES
        // ==================================================

        const address1 = await getOrCreate(
            () => tx.orm.public.Address
                .where({
                    id_usuario: customer1.id_usuario,
                    alias: "Casa"
                })
                .first(),

            () => tx.orm.public.Address.create({
                id_usuario: customer1.id_usuario,
                alias: "Casa",
                destinatario: "Maria Garcia",
                telefono_entrega: "8095550101",
                provincia: "Santo Domingo",
                municipio: "Santo Domingo Este",
                sector: "Alma Rosa",
                calle_numero: "Calle 1, casa 15",
                referencia: "Cerca del parque",
                codigo_postal: "11501",
                es_principal: true,
                activo: true
            })
        )

        const address2 = await getOrCreate(
            () => tx.orm.public.Address
                .where({
                    id_usuario: customer2.id_usuario,
                    alias: "Trabajo"
                })
                .first(),

            () => tx.orm.public.Address.create({
                id_usuario: customer2.id_usuario,
                alias: "Trabajo",
                destinatario: "Juan Martinez",
                telefono_entrega: "8095550102",
                provincia: "Santo Domingo",
                municipio: "Santo Domingo Este",
                sector: "Los Mina",
                calle_numero: "Avenida Venezuela, local 20",
                referencia: "Frente a la plaza",
                codigo_postal: "11903",
                es_principal: true,
                activo: true
            })
        )

        const address3 = await getOrCreate(
            () => tx.orm.public.Address
                .where({
                    id_usuario: customer3.id_usuario,
                    alias: "Casa"
                })
                .first(),

            () => tx.orm.public.Address.create({
                id_usuario: customer3.id_usuario,
                alias: "Casa",
                destinatario: "Laura Sanchez",
                telefono_entrega: "8095550103",
                provincia: "Santo Domingo",
                municipio: "Santo Domingo Este",
                sector: "Ensanche Ozama",
                calle_numero: "Calle Duarte, casa 8",
                referencia: "Porton blanco",
                codigo_postal: "11504",
                es_principal: true,
                activo: true
            })
        )

        // ==================================================
        // 4. CATEGORIAS
        // ==================================================

        const categoryCaps = await tx.orm.public.Category.upsert({
            create: {
                nombre: "Gorras",
                slug: "gorras",
                descripcion: "Gorras personalizables",
                orden_visual: 1,
                activo: true
            },
            update: {
                descripcion: "Gorras personalizables",
                activo: true
            },
            conflictOn: {
                slug: "gorras"
            }
        })

        const categorySports = await tx.orm.public.Category.upsert({
            create: {
                nombre: "Gorras deportivas",
                slug: "gorras-deportivas",
                descripcion: "Gorras para actividades deportivas",
                id_categoria_padre: categoryCaps.id_categoria,
                orden_visual: 1,
                activo: true
            },
            update: {
                descripcion: "Gorras para actividades deportivas",
                id_categoria_padre: categoryCaps.id_categoria,
                activo: true
            },
            conflictOn: {
                slug: "gorras-deportivas"
            }
        })

        const categoryClothing = await tx.orm.public.Category.upsert({
            create: {
                nombre: "Ropa",
                slug: "ropa",
                descripcion: "Ropa personalizable",
                orden_visual: 2,
                activo: true
            },
            update: {
                descripcion: "Ropa personalizable",
                activo: true
            },
            conflictOn: {
                slug: "ropa"
            }
        })

        // ==================================================
        // 5. PRODUCTOS
        // ==================================================

        const productSeeds = [
            {
                sku_base: "GOR-001",
                nombre: "Gorra clasica",
                descripcion: "Gorra ajustable ideal para uso diario y personalizacion.",
                marca: "CAP Style",
                material: "Algodon",
                precio_base: 650,
                costo_referencia: 300,
                id_categoria: categoryCaps.id_categoria
            },
            {
                sku_base: "GOR-002",
                nombre: "Gorra deportiva",
                descripcion: "Gorra ligera y transpirable para actividades deportivas.",
                marca: "CAP Style",
                material: "Poliester",
                precio_base: 850,
                costo_referencia: 420,
                id_categoria: categorySports.id_categoria
            },
            {
                sku_base: "GOR-003",
                nombre: "Gorra premium",
                descripcion: "Gorra de alta calidad con acabado premium.",
                marca: "CAP Style",
                material: "Algodon premium",
                precio_base: 1100,
                costo_referencia: 600,
                id_categoria: categoryCaps.id_categoria
            },
            {
                sku_base: "TSH-001",
                nombre: "Camiseta basica",
                descripcion: "Camiseta de algodon disponible para estampados.",
                marca: "CAP Style",
                material: "Algodon",
                precio_base: 500,
                costo_referencia: 220,
                id_categoria: categoryClothing.id_categoria
            }
        ]

        const products = []

        for (const product of productSeeds) {

            const savedProduct = await tx.orm.public.Product.upsert({
                create: {
                    ...product,
                    precio_base: toDecimal(product.precio_base),
                    costo_referencia: toDecimal(product.costo_referencia),
                    estado_producto: "publicado",
                    activo: true
                },
                update: {
                    ...product,
                    precio_base: toDecimal(product.precio_base),
                    costo_referencia: toDecimal(product.costo_referencia),
                    estado_producto: "publicado",
                    activo: true
                },
                conflictOn: {
                    sku_base: product.sku_base
                }
            })

            products.push(savedProduct)
        }

        const [
            capClassic,
            capSports,
            capPremium,
            shirt
        ] = products

        // ==================================================
        // 6. VARIANTES
        // ==================================================

        const variantSeeds = [
            {
                id_producto: capClassic.id_producto,
                sku_variante: "GOR-001-NEG",
                color_nombre: "Negro",
                color_hex: "#000000",
                talla: "Ajustable",
                precio_adicional: 0,
                peso_gramos: 120
            },
            {
                id_producto: capClassic.id_producto,
                sku_variante: "GOR-001-BLA",
                color_nombre: "Blanco",
                color_hex: "#FFFFFF",
                talla: "Ajustable",
                precio_adicional: 0,
                peso_gramos: 120
            },
            {
                id_producto: capSports.id_producto,
                sku_variante: "GOR-002-AZU",
                color_nombre: "Azul",
                color_hex: "#1D4ED8",
                talla: "Ajustable",
                precio_adicional: 50,
                peso_gramos: 110
            },
            {
                id_producto: capSports.id_producto,
                sku_variante: "GOR-002-ROJ",
                color_nombre: "Rojo",
                color_hex: "#DC2626",
                talla: "Ajustable",
                precio_adicional: 50,
                peso_gramos: 110
            },
            {
                id_producto: capPremium.id_producto,
                sku_variante: "GOR-003-NEG",
                color_nombre: "Negro",
                color_hex: "#000000",
                talla: "Ajustable",
                precio_adicional: 0,
                peso_gramos: 140
            },
            {
                id_producto: capPremium.id_producto,
                sku_variante: "GOR-003-GRI",
                color_nombre: "Gris",
                color_hex: "#6B7280",
                talla: "Ajustable",
                precio_adicional: 0,
                peso_gramos: 140
            },
            {
                id_producto: shirt.id_producto,
                sku_variante: "TSH-001-BLA",
                color_nombre: "Blanco",
                color_hex: "#FFFFFF",
                talla: "M",
                precio_adicional: 0,
                peso_gramos: 180
            },
            {
                id_producto: shirt.id_producto,
                sku_variante: "TSH-001-NEG",
                color_nombre: "Negro",
                color_hex: "#000000",
                talla: "L",
                precio_adicional: 0,
                peso_gramos: 180
            }
        ]

        const variants = []

        for (const variant of variantSeeds) {

            const savedVariant = await tx.orm.public.ProductVariant.upsert({
                create: {
                    ...variant,
                    precio_adicional: toDecimal(variant.precio_adicional),
                    activo: true
                },
                update: {
                    ...variant,
                    precio_adicional: toDecimal(variant.precio_adicional),
                    activo: true
                },
                conflictOn: {
                    sku_variante: variant.sku_variante
                }
            })

            variants.push(savedVariant)
        }

        // ==================================================
        // 7. IMAGENES DE PRODUCTOS
        // ==================================================

        const imageSeeds = [
            {
                product: capClassic,
                variant: variants[0],
                url: "https://placehold.co/800x800/png?text=Gorra+Clasica+Negra",
                alt: "Gorra clasica negra",
                primary: true
            },
            {
                product: capClassic,
                variant: variants[1],
                url: "https://placehold.co/800x800/png?text=Gorra+Clasica+Blanca",
                alt: "Gorra clasica blanca",
                primary: false
            },
            {
                product: capSports,
                variant: variants[2],
                url: "https://placehold.co/800x800/png?text=Gorra+Deportiva+Azul",
                alt: "Gorra deportiva azul",
                primary: true
            },
            {
                product: capSports,
                variant: variants[3],
                url: "https://placehold.co/800x800/png?text=Gorra+Deportiva+Roja",
                alt: "Gorra deportiva roja",
                primary: false
            },
            {
                product: capPremium,
                variant: variants[4],
                url: "https://placehold.co/800x800/png?text=Gorra+Premium+Negra",
                alt: "Gorra premium negra",
                primary: true
            },
            {
                product: capPremium,
                variant: variants[5],
                url: "https://placehold.co/800x800/png?text=Gorra+Premium+Gris",
                alt: "Gorra premium gris",
                primary: false
            },
            {
                product: shirt,
                variant: variants[6],
                url: "https://placehold.co/800x800/png?text=Camiseta+Blanca",
                alt: "Camiseta blanca",
                primary: true
            },
            {
                product: shirt,
                variant: variants[7],
                url: "https://placehold.co/800x800/png?text=Camiseta+Negra",
                alt: "Camiseta negra",
                primary: false
            }
        ]

        for (const image of imageSeeds) {

            await getOrCreate(
                () => tx.orm.public.ProductImage
                    .where({
                        url_archivo: image.url
                    })
                    .first(),

                () => tx.orm.public.ProductImage.create({
                    id_producto: image.product.id_producto,
                    id_variante: image.variant.id_variante,
                    url_archivo: image.url,
                    texto_alternativo: image.alt,
                    orden_visual: 1,
                    es_principal: image.primary,
                    activo: true
                })
            )
        }

        // ==================================================
        // 8. TECNICAS DE PERSONALIZACION
        // ==================================================

        const techniqueEmbroidery = await tx.orm.public.PersonalizationTechnique.upsert({
            create: {
                nombre: "Bordado",
                descripcion: "Personalizacion mediante bordado de hilo.",
                precio_base: toDecimal(150),
                dias_adicionales: 2,
                requiere_revision_manual: true,
                activo: true
            },
            update: {
                descripcion: "Personalizacion mediante bordado de hilo.",
                precio_base: toDecimal(150),
                activo: true
            },
            conflictOn: {
                nombre: "Bordado"
            }
        })

        const techniquePrint = await tx.orm.public.PersonalizationTechnique.upsert({
            create: {
                nombre: "Estampado",
                descripcion: "Personalizacion mediante estampado.",
                precio_base: toDecimal(100),
                dias_adicionales: 1,
                requiere_revision_manual: false,
                activo: true
            },
            update: {
                descripcion: "Personalizacion mediante estampado.",
                precio_base: toDecimal(100),
                activo: true
            },
            conflictOn: {
                nombre: "Estampado"
            }
        })

        const techniqueVinyl = await tx.orm.public.PersonalizationTechnique.upsert({
            create: {
                nombre: "Vinil textil",
                descripcion: "Aplicacion de vinil textil sobre el producto.",
                precio_base: toDecimal(125),
                dias_adicionales: 1,
                requiere_revision_manual: true,
                activo: true
            },
            update: {
                descripcion: "Aplicacion de vinil textil sobre el producto.",
                precio_base: toDecimal(125),
                activo: true
            },
            conflictOn: {
                nombre: "Vinil textil"
            }
        })

        // ==================================================
        // 9. ZONAS DE PERSONALIZACION
        // ==================================================

        const zoneFront = await tx.orm.public.PersonalizationZone.upsert({
            create: {
                nombre: "Frontal",
                descripcion: "Parte frontal del producto.",
                ancho_maximo: toDecimal(10),
                alto_maximo: toDecimal(5),
                unidad_medida: "cm",
                precio_adicional: toDecimal(0),
                activo: true
            },
            update: {
                descripcion: "Parte frontal del producto.",
                ancho_maximo: toDecimal(10),
                alto_maximo: toDecimal(5),
                precio_adicional: toDecimal(0),
                activo: true
            },
            conflictOn: {
                nombre: "Frontal"
            }
        })

        const zoneSide = await tx.orm.public.PersonalizationZone.upsert({
            create: {
                nombre: "Lateral",
                descripcion: "Zona lateral del producto.",
                ancho_maximo: toDecimal(6),
                alto_maximo: toDecimal(4),
                unidad_medida: "cm",
                precio_adicional: toDecimal(50),
                activo: true
            },
            update: {
                descripcion: "Zona lateral del producto.",
                ancho_maximo: toDecimal(6),
                alto_maximo: toDecimal(4),
                precio_adicional: toDecimal(50),
                activo: true
            },
            conflictOn: {
                nombre: "Lateral"
            }
        })

        const zoneBack = await tx.orm.public.PersonalizationZone.upsert({
            create: {
                nombre: "Trasera",
                descripcion: "Parte trasera del producto.",
                ancho_maximo: toDecimal(8),
                alto_maximo: toDecimal(4),
                unidad_medida: "cm",
                precio_adicional: toDecimal(25),
                activo: true
            },
            update: {
                descripcion: "Parte trasera del producto.",
                ancho_maximo: toDecimal(8),
                alto_maximo: toDecimal(4),
                precio_adicional: toDecimal(25),
                activo: true
            },
            conflictOn: {
                nombre: "Trasera"
            }
        })

        // ==================================================
        // 10. OPCIONES DE PERSONALIZACION
        // ==================================================

        const optionSeeds = [
            {
                product: capClassic,
                technique: techniqueEmbroidery,
                zone: zoneFront,
                price: 150
            },
            {
                product: capClassic,
                technique: techniqueEmbroidery,
                zone: zoneSide,
                price: 200
            },
            {
                product: capSports,
                technique: techniqueEmbroidery,
                zone: zoneFront,
                price: 175
            },
            {
                product: capSports,
                technique: techniquePrint,
                zone: zoneFront,
                price: 100
            },
            {
                product: capPremium,
                technique: techniqueEmbroidery,
                zone: zoneFront,
                price: 200
            },
            {
                product: capPremium,
                technique: techniqueVinyl,
                zone: zoneSide,
                price: 125
            },
            {
                product: shirt,
                technique: techniquePrint,
                zone: zoneFront,
                price: 100
            },
            {
                product: shirt,
                technique: techniqueVinyl,
                zone: zoneBack,
                price: 150
            }
        ]

        const options = []

        for (const option of optionSeeds) {

            const savedOption = await getOrCreate(
                () => tx.orm.public.PersonalizationOption
                    .where({
                        id_producto: option.product.id_producto,
                        id_tecnica: option.technique.id_tecnica,
                        id_zona: option.zone.id_zona
                    })
                    .first(),

                () => tx.orm.public.PersonalizationOption.create({
                    id_producto: option.product.id_producto,
                    id_tecnica: option.technique.id_tecnica,
                    id_zona: option.zone.id_zona,
                    precio_unitario: toDecimal(option.price),
                    cantidad_minima: 1,
                    cantidad_maxima: 100,
                    activo: true
                })
            )

            options.push(savedOption)
        }

        // ==================================================
        // 11. DISEÑOS PERSONALIZADOS
        // ==================================================

        const designSeeds = [
            {
                user: customer1,
                variant: variants[0],
                option: options[0],
                name: "Logo empresa frontal",
                text: "MI EMPRESA",
                status: "aprobado",
                approver: employee
            },
            {
                user: customer2,
                variant: variants[2],
                option: options[2],
                name: "Diseno deportivo",
                text: "TEAM RD",
                status: "en_revision",
                approver: null
            },
            {
                user: customer3,
                variant: variants[4],
                option: options[4],
                name: "Gorra corporativa",
                text: "CAP STYLE",
                status: "aprobado",
                approver: employee
            },
            {
                user: customer1,
                variant: variants[6],
                option: options[6],
                name: "Camiseta promocional",
                text: "EVENTO 2026",
                status: "requiere_correccion",
                approver: employee
            },
            {
                user: customer2,
                variant: variants[3],
                option: options[3],
                name: "Estampado personalizado",
                text: "LOS CAMPEONES",
                status: "rechazado",
                approver: employee
            }
        ]

        const designs = []

        for (const design of designSeeds) {

            const savedDesign = await getOrCreate(
                () => tx.orm.public.CustomDesign
                    .where({
                        id_usuario: design.user.id_usuario,
                        nombre_diseno: design.name
                    })
                    .first(),

                () => tx.orm.public.CustomDesign.create({
                    id_usuario: design.user.id_usuario,
                    id_variante: design.variant.id_variante,
                    id_opcion: design.option.id_opcion,
                    nombre_diseno: design.name,
                    texto_personalizado: design.text,
                    fuente_texto: "Arial",
                    color_texto: "#FFFFFF",
                    url_arte: "https://placehold.co/1000x1000/png?text=Diseno+Personalizado",
                    tipo_mime_arte: "image/png",
                    tamano_arte_bytes: 250000n,
                    url_vista_previa: "https://placehold.co/800x800/png?text=Vista+Previa",
                    estado_diseno: design.status,
                    notas_cliente: "Favor mantener el diseno centrado.",
                    notas_revision: design.approver
                        ? "Diseno revisado por el equipo."
                        : null,
                    aprobado_por: design.status === "aprobado"
                        ? design.approver?.id_usuario ?? null
                        : null,
                    aprobado_en: design.status === "aprobado"
                        ? new Date()
                        : null
                })
            )

            designs.push(savedDesign)
        }

        // ==================================================
        // 12. COTIZACIONES
        // ==================================================

        const quote1 = await tx.orm.public.Quote.upsert({
            create: {
                codigo_cotizacion: "COT-DEMO-001",
                id_usuario: customer1.id_usuario,
                estado_cotizacion: "convertida",
                valida_hasta: dateOnlyFromNow(15),
                subtotal: toDecimal(4000),
                descuento: toDecimal(200),
                impuesto: toDecimal(684),
                costo_entrega: toDecimal(150),
                total: toDecimal(4634),
                observaciones: "Cotizacion de demostracion aprobada.",
                creado_por: employee.id_usuario
            },
            update: {
                estado_cotizacion: "convertida",
                subtotal: toDecimal(4000),
                descuento: toDecimal(200),
                impuesto: toDecimal(684),
                costo_entrega: toDecimal(150),
                total: toDecimal(4634)
            },
            conflictOn: {
                codigo_cotizacion: "COT-DEMO-001"
            }
        })

        const quote2 = await tx.orm.public.Quote.upsert({
            create: {
                codigo_cotizacion: "COT-DEMO-002",
                id_usuario: customer2.id_usuario,
                estado_cotizacion: "enviada",
                valida_hasta: dateOnlyFromNow(10),
                subtotal: toDecimal(3225),
                descuento: toDecimal(0),
                impuesto: toDecimal(580.50),
                costo_entrega: toDecimal(150),
                total: toDecimal(3955.50),
                observaciones: "Pendiente de respuesta del cliente.",
                creado_por: employee.id_usuario
            },
            update: {
                estado_cotizacion: "enviada",
                subtotal: toDecimal(3225),
                descuento: toDecimal(0),
                impuesto: toDecimal(580.50),
                costo_entrega: toDecimal(150),
                total: toDecimal(3955.50)
            },
            conflictOn: {
                codigo_cotizacion: "COT-DEMO-002"
            }
        })

        const quote3 = await tx.orm.public.Quote.upsert({
            create: {
                codigo_cotizacion: "COT-DEMO-003",
                id_usuario: customer3.id_usuario,
                estado_cotizacion: "convertida",
                valida_hasta: dateOnlyFromNow(20),
                subtotal: toDecimal(6500),
                descuento: toDecimal(300),
                impuesto: toDecimal(1170),
                costo_entrega: toDecimal(200),
                total: toDecimal(7570),
                observaciones: "Pedido corporativo.",
                creado_por: admin.id_usuario
            },
            update: {
                estado_cotizacion: "convertida",
                subtotal: toDecimal(6500),
                descuento: toDecimal(300),
                impuesto: toDecimal(1170),
                costo_entrega: toDecimal(200),
                total: toDecimal(7570)
            },
            conflictOn: {
                codigo_cotizacion: "COT-DEMO-003"
            }
        })

        // ==================================================
        // 13. DETALLES DE COTIZACION
        // ==================================================

        const quoteDetailSeeds = [
            {
                quote: quote1,
                variant: variants[0],
                design: designs[0],
                quantity: 5,
                base: 650,
                custom: 150,
                subtotal: 4000
            },
            {
                quote: quote2,
                variant: variants[2],
                design: designs[1],
                quantity: 3,
                base: 900,
                custom: 175,
                subtotal: 3225
            },
            {
                quote: quote3,
                variant: variants[4],
                design: designs[2],
                quantity: 5,
                base: 1100,
                custom: 200,
                subtotal: 6500
            }
        ]

        for (const detail of quoteDetailSeeds) {

            await getOrCreate(
                () => tx.orm.public.QuoteDetail
                    .where({
                        id_cotizacion: detail.quote.id_cotizacion,
                        id_variante: detail.variant.id_variante
                    })
                    .first(),

                () => tx.orm.public.QuoteDetail.create({
                    id_cotizacion: detail.quote.id_cotizacion,
                    id_variante: detail.variant.id_variante,
                    id_diseno: detail.design.id_diseno,
                    cantidad: detail.quantity,
                    precio_unitario_base: toDecimal(detail.base),
                    precio_unitario_personalizacion: toDecimal(detail.custom),
                    descuento_linea: toDecimal(0),
                    subtotal_linea: toDecimal(detail.subtotal),
                    dias_produccion_estimados: 3
                })
            )
        }

        // ==================================================
        // 14. PEDIDOS
        // ==================================================

        const order1 = await tx.orm.public.Order.upsert({
            create: {
                codigo_pedido: "PED-DEMO-001",
                id_usuario: customer1.id_usuario,
                id_direccion: address1.id_direccion,
                id_cotizacion: quote1.id_cotizacion,
                estado_pedido: "en_produccion",
                subtotal: toDecimal(4000),
                descuento: toDecimal(200),
                impuesto: toDecimal(684),
                costo_entrega: toDecimal(150),
                total: toDecimal(4634),
                moneda: "DOP",
                notas_cliente: "Entregar en horario de la tarde.",
                notas_internas: "Pedido de demostracion."
            },
            update: {
                estado_pedido: "en_produccion",
                subtotal: toDecimal(4000),
                descuento: toDecimal(200),
                impuesto: toDecimal(684),
                costo_entrega: toDecimal(150),
                total: toDecimal(4634)
            },
            conflictOn: {
                codigo_pedido: "PED-DEMO-001"
            }
        })

        const order2 = await tx.orm.public.Order.upsert({
            create: {
                codigo_pedido: "PED-DEMO-002",
                id_usuario: customer3.id_usuario,
                id_direccion: address3.id_direccion,
                id_cotizacion: quote3.id_cotizacion,
                estado_pedido: "listo_para_entrega",
                subtotal: toDecimal(6500),
                descuento: toDecimal(300),
                impuesto: toDecimal(1170),
                costo_entrega: toDecimal(200),
                total: toDecimal(7570),
                moneda: "DOP",
                notas_cliente: "Llamar antes de entregar.",
                notas_internas: "Pedido corporativo de demostracion."
            },
            update: {
                estado_pedido: "listo_para_entrega",
                subtotal: toDecimal(6500),
                descuento: toDecimal(300),
                impuesto: toDecimal(1170),
                costo_entrega: toDecimal(200),
                total: toDecimal(7570)
            },
            conflictOn: {
                codigo_pedido: "PED-DEMO-002"
            }
        })

        // ==================================================
        // 15. DETALLES DE PEDIDO
        // ==================================================

        const orderDetailSeeds = [
            {
                order: order1,
                variant: variants[0],
                design: designs[0],
                sku: "GOR-001-NEG",
                product: "Gorra clasica",
                variantName: "Negro - Ajustable",
                quantity: 5,
                base: 650,
                custom: 150,
                total: 4000
            },
            {
                order: order2,
                variant: variants[4],
                design: designs[2],
                sku: "GOR-003-NEG",
                product: "Gorra premium",
                variantName: "Negro - Ajustable",
                quantity: 5,
                base: 1100,
                custom: 200,
                total: 6500
            }
        ]

        for (const detail of orderDetailSeeds) {

            await getOrCreate(
                () => tx.orm.public.OrderDetail
                    .where({
                        id_pedido: detail.order.id_pedido,
                        sku_snapshot: detail.sku
                    })
                    .first(),

                () => tx.orm.public.OrderDetail.create({
                    id_pedido: detail.order.id_pedido,
                    id_variante: detail.variant.id_variante,
                    id_diseno: detail.design.id_diseno,
                    sku_snapshot: detail.sku,
                    nombre_producto_snapshot: detail.product,
                    variante_snapshot: detail.variantName,
                    cantidad: detail.quantity,
                    precio_unitario_base: toDecimal(detail.base),
                    precio_unitario_personalizacion: toDecimal(detail.custom),
                    descuento_linea: toDecimal(0),
                    total_linea: toDecimal(detail.total),
                    especificacion_snapshot: {
                        tecnica: "Bordado",
                        zona: "Frontal",
                        texto: detail.design.texto_personalizado
                    }
                })
            )
        }

        // ==================================================
        // 16. HISTORIAL DE ESTADOS DEL PEDIDO
        // ==================================================

        const historySeeds = [
            {
                order: order1,
                previous: null,
                current: "recibido",
                comment: "Pedido recibido correctamente.",
                daysAgo: 4
            },
            {
                order: order1,
                previous: "recibido",
                current: "en_produccion",
                comment: "El pedido entro en produccion.",
                daysAgo: 2
            },
            {
                order: order2,
                previous: null,
                current: "recibido",
                comment: "Pedido recibido correctamente.",
                daysAgo: 5
            },
            {
                order: order2,
                previous: "recibido",
                current: "en_produccion",
                comment: "Personalizacion completada.",
                daysAgo: 3
            },
            {
                order: order2,
                previous: "en_produccion",
                current: "listo_para_entrega",
                comment: "Pedido listo para despacho.",
                daysAgo: 1
            }
        ]

        for (const history of historySeeds) {

            await getOrCreate(
                () => tx.orm.public.OrderStatusHistory
                    .where({
                        id_pedido: history.order.id_pedido,
                        estado_nuevo: history.current,
                        comentario: history.comment
                    })
                    .first(),

                () => tx.orm.public.OrderStatusHistory.create({
                    id_pedido: history.order.id_pedido,
                    estado_anterior: history.previous,
                    estado_nuevo: history.current,
                    comentario: history.comment,
                    visible_cliente: true,
                    cambiado_por: employee.id_usuario,
                    cambiado_en: dateTimeAgo(history.daysAgo)
                })
            )
        }

        // ==================================================
        // 17. PAGOS
        // ==================================================

        const paymentSeeds = [
            {
                order: order1,
                idempotency: "SEED-PAY-001",
                reference: "DEMO-REF-001",
                amount: 4634,
                status: "aprobado",
                method: "tarjeta"
            },
            {
                order: order2,
                idempotency: "SEED-PAY-002",
                reference: "DEMO-REF-002",
                amount: 7570,
                status: "pendiente",
                method: "transferencia"
            },
            {
                order: order2,
                idempotency: "SEED-PAY-003",
                reference: "DEMO-REF-003",
                amount: 7570,
                status: "error",
                method: "tarjeta"
            }
        ]

        for (const payment of paymentSeeds) {

            await tx.orm.public.Payment.upsert({
                create: {
                    id_pedido: payment.order.id_pedido,
                    proveedor: "Pasarela demo",
                    referencia_proveedor: payment.reference,
                    metodo_pago: payment.method,
                    monto: toDecimal(payment.amount),
                    moneda: "DOP",
                    estado_pago: payment.status,
                    clave_idempotencia: payment.idempotency,
                    codigo_respuesta: payment.status === "aprobado"
                        ? "00"
                        : null,
                    motivo_fallo: payment.status === "error"
                        ? "Pago rechazado para demostracion."
                        : null,
                    solicitado_en: dateTimeAgo(1),
                    confirmado_en: payment.status === "aprobado"
                        ? dateTimeAgo(1)
                        : null
                },
                update: {
                    estado_pago: payment.status,
                    monto: toDecimal(payment.amount)
                },
                conflictOn: {
                    clave_idempotencia: payment.idempotency
                }
            })
        }

        // ==================================================
        // 18. ENTREGAS
        // ==================================================

        const deliverySeeds = [
            {
                order: order1,
                tracking: "CAP-DEMO-TRACK-001",
                status: "pendiente",
                recipient: "Maria Garcia",
                phone: "8095550101",
                address: {
                    provincia: "Santo Domingo",
                    municipio: "Santo Domingo Este",
                    sector: "Alma Rosa",
                    calle: "Calle 1, casa 15"
                },
                cost: 150
            },
            {
                order: order2,
                tracking: "CAP-DEMO-TRACK-002",
                status: "preparando",
                recipient: "Laura Sanchez",
                phone: "8095550103",
                address: {
                    provincia: "Santo Domingo",
                    municipio: "Santo Domingo Este",
                    sector: "Ensanche Ozama",
                    calle: "Calle Duarte, casa 8"
                },
                cost: 200
            }
        ]

        for (const delivery of deliverySeeds) {

            await tx.orm.public.Delivery.upsert({
                create: {
                    id_pedido: delivery.order.id_pedido,
                    tipo_entrega: "mensajeria",
                    empresa_mensajeria: "Mensajeria Demo",
                    codigo_rastreo: delivery.tracking,
                    destinatario: delivery.recipient,
                    telefono_entrega: delivery.phone,
                    direccion_snapshot: delivery.address,
                    estado_entrega: delivery.status,
                    fecha_estimada: dateOnlyFromNow(3),
                    costo_entrega: toDecimal(delivery.cost),
                    notas: "Entrega de demostracion."
                },
                update: {
                    estado_entrega: delivery.status,
                    destinatario: delivery.recipient,
                    direccion_snapshot: delivery.address,
                    costo_entrega: toDecimal(delivery.cost)
                },
                conflictOn: {
                    codigo_rastreo: delivery.tracking
                }
            })
        }

        // ==================================================
        // 19. INVENTARIOS
        // ==================================================

        const inventoryRows = []

        for (let index = 0; index < variants.length; index++) {

            const variant = variants[index]
            const quantity = 30 + (index * 5)

            const inventory = await tx.orm.public.Inventory.upsert({
                create: {
                    id_variante: variant.id_variante,
                    cantidad_fisica: quantity,
                    cantidad_reservada: index === 0 ? 5 : 0,
                    stock_minimo: 5,
                    ubicacion: `Estante A-${index + 1}`
                },
                update: {
                    cantidad_fisica: quantity,
                    cantidad_reservada: index === 0 ? 5 : 0,
                    stock_minimo: 5,
                    ubicacion: `Estante A-${index + 1}`
                },
                conflictOn: {
                    id_variante: variant.id_variante
                }
            })

            inventoryRows.push(inventory)
        }

        // ==================================================
        // 20. MOVIMIENTOS DE INVENTARIO
        // ==================================================

        const movementSeeds = [
            {
                inventory: inventoryRows[0],
                type: "entrada",
                quantity: 30,
                reason: "Inventario inicial de demostracion.",
                balance: 30
            },
            {
                inventory: inventoryRows[1],
                type: "entrada",
                quantity: 35,
                reason: "Recepcion de mercancia.",
                balance: 35
            },
            {
                inventory: inventoryRows[0],
                type: "reserva",
                quantity: 5,
                reason: "Reserva para pedido PED-DEMO-001.",
                balance: 30
            }
        ]

        for (const movement of movementSeeds) {

            await getOrCreate(
                () => tx.orm.public.InventoryMovement
                    .where({
                        id_inventario: movement.inventory.id_inventario,
                        tipo_movimiento: movement.type,
                        motivo: movement.reason
                    })
                    .first(),

                () => tx.orm.public.InventoryMovement.create({
                    id_inventario: movement.inventory.id_inventario,
                    tipo_movimiento: movement.type,
                    cantidad: movement.quantity,
                    tipo_referencia: "pedido",
                    id_referencia: order1.id_pedido,
                    motivo: movement.reason,
                    saldo_fisico_resultante: movement.balance,
                    realizado_por: employee.id_usuario,
                    realizado_en: dateTimeAgo(2)
                })
            )
        }

        // ==================================================
        // 21. NOTIFICACIONES
        // ==================================================

        const notificationSeeds = [
            {
                user: customer1,
                order: order1,
                channel: "sistema",
                event: "pedido_recibido",
                subject: "Hemos recibido tu pedido",
                content: "Tu pedido PED-DEMO-001 ha sido recibido correctamente.",
                status: "enviado"
            },
            {
                user: customer1,
                order: order1,
                channel: "correo",
                event: "pedido_produccion",
                subject: "Tu pedido esta en produccion",
                content: "Estamos trabajando en la personalizacion de tus productos.",
                status: "enviado"
            },
            {
                user: customer2,
                order: null,
                channel: "sistema",
                event: "cotizacion_enviada",
                subject: "Tu cotizacion esta lista",
                content: "La cotizacion COT-DEMO-002 esta disponible para revisar.",
                status: "leido"
            },
            {
                user: customer3,
                order: order2,
                channel: "whatsapp",
                event: "pedido_listo",
                subject: "Tu pedido esta listo",
                content: "Tu pedido PED-DEMO-002 esta listo para entrega.",
                status: "pendiente"
            },
            {
                user: admin,
                order: null,
                channel: "sistema",
                event: "stock_bajo",
                subject: "Alerta de inventario",
                content: "Una variante se esta acercando al stock minimo.",
                status: "pendiente"
            }
        ]

        for (const notification of notificationSeeds) {

            await getOrCreate(
                () => tx.orm.public.Notification
                    .where({
                        id_usuario: notification.user.id_usuario,
                        tipo_evento: notification.event,
                        asunto: notification.subject
                    })
                    .first(),

                () => tx.orm.public.Notification.create({
                    id_usuario: notification.user.id_usuario,
                    id_pedido: notification.order?.id_pedido ?? null,
                    canal: notification.channel,
                    tipo_evento: notification.event,
                    asunto: notification.subject,
                    contenido: notification.content,
                    estado_envio: notification.status,
                    intentos: notification.status === "enviado" ? 1 : 0,
                    programado_en: new Date(),
                    enviado_en: notification.status === "enviado"
                        ? new Date()
                        : null,
                    leido_en: notification.status === "leido"
                        ? new Date()
                        : null
                })
            )
        }

        // ==================================================
        // 22. AUDITORIA DEL SISTEMA
        // ==================================================

        const auditSeeds: AuditSeed[] = [
            {
                user: admin,
                action: "crear_producto",
                entity: "productos",
                record: "GOR-001",
                previous: null,
                next: {
                    nombre: "Gorra clasica",
                    activo: true
                }
            },
            {
                user: employee,
                action: "aprobar_diseno",
                entity: "disenos_personalizados",
                record: "DISEÑO-DEMO-001",
                previous: {
                    estado: "en_revision"
                },
                next: {
                    estado: "aprobado"
                }
            },
            {
                user: employee,
                action: "actualizar_pedido",
                entity: "pedidos",
                record: "PED-DEMO-001",
                previous: {
                    estado: "recibido"
                },
                next: {
                    estado: "en_produccion"
                }
            },
            {
                user: admin,
                action: "ajustar_inventario",
                entity: "inventarios",
                record: "GOR-001-NEG",
                previous: {
                    cantidad: 25
                },
                next: {
                    cantidad: 30
                }
            }
        ]

        for (const audit of auditSeeds) {

            await getOrCreate(
                () => tx.orm.public.SystemAudit
                    .where({
                        accion: audit.action,
                        entidad: audit.entity,
                        id_registro: audit.record
                    })
                    .first(),

                () => tx.orm.public.SystemAudit.create({
                    id_usuario: audit.user.id_usuario,
                    accion: audit.action,
                    entidad: audit.entity,
                    id_registro: audit.record,
                    datos_anteriores: audit.previous,
                    datos_nuevos: audit.next,
                    direccion_ip: "127.0.0.1",
                    agente_usuario: "CAP Style RD Seed",
                    registrado_en: new Date()
                })
            )
        }

        // ==================================================
        // RESULTADO DEL SEED
        // ==================================================

        return {
            roles: rolesSeed.length,
            usuarios: users.length,
            direcciones: 3,
            categorias: 3,
            productos: products.length,
            variantes: variants.length,
            imagenes: imageSeeds.length,
            tecnicas_personalizacion: 3,
            zonas_personalizacion: 3,
            opciones_personalizacion: options.length,
            disenos_personalizados: designs.length,
            cotizaciones: 3,
            detalles_cotizacion: quoteDetailSeeds.length,
            pedidos: 2,
            detalles_pedido: orderDetailSeeds.length,
            historial_estados: historySeeds.length,
            pagos: paymentSeeds.length,
            entregas: deliverySeeds.length,
            inventarios: inventoryRows.length,
            movimientos_inventario: movementSeeds.length,
            notificaciones: notificationSeeds.length,
            auditorias: auditSeeds.length
        }
    })
}
