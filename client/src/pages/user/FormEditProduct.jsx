import React, { useEffect, useState } from 'react'
import useEcomStore from '../../store/ecom-store'
import { readProduct, updateProduct } from '../../api/product'
import { toast } from 'react-toastify'
import Uploadfile from "../Uploadfile";
import { useParams, useNavigate } from 'react-router-dom'

const initialState = {
    title: "",
    description: "",
    price: 0,
    quantity: 0,
    categoryId: '',
    images: []
}

const FormEditProduct = () => {
    const { id } = useParams()
    const navigate = useNavigate()

    const token = useEcomStore((state) => state.token)
    const getCategory = useEcomStore((state) => state.getCategory)
    const categories = useEcomStore((state) => state.categories) || []

    const [form, setForm] = useState(initialState)
    const [loading, setLoading] = useState(true)

    // ดึงหมวดหมู่และสินค้า
    useEffect(() => {
        const fetchData = async () => {
            try {
                await getCategory() // โหลด categories
                const res = await readProduct(token, id) // ดึงสินค้า
                setForm({
                    title: res.data.title,
                    description: res.data.description,
                    price: res.data.price,
                    quantity: res.data.quantity,
                    categoryId: res.data.categoryId || "",
                    images: res.data.images || []
                })
                setLoading(false)
            } catch (err) {
                console.error(err)
                toast.error("ไม่สามารถโหลดข้อมูลสินค้าได้")
                navigate("/admin/product")
            }
        }
        fetchData()
    }, [token, id, getCategory, navigate])

    const handleOnChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            const res = await updateProduct(token, id, form)
            toast.success(`แก้ไขข้อมูล ${res.data.title} สำเร็จ`)
            navigate('/contact-us')
        } catch (err) {
            console.error(err)
            toast.error("เกิดข้อผิดพลาดในการแก้ไขสินค้า")
        }
    }

    if (loading) return <p>Loading...</p>

    return (
        <div className='container mx-auto p-4 bg-white shadow-md'>
            <form onSubmit={handleSubmit}>
                <h1>แก้ไขสินค้า</h1>

                <input
                    className='border'
                    value={form.title}
                    onChange={handleOnChange}
                    placeholder='Title'
                    name='title'
                />
                <input
                    className='border'
                    value={form.description}
                    onChange={handleOnChange}
                    placeholder='Description'
                    name='description'
                />
                <input
                    type='number'
                    className='border'
                    value={form.price}
                    onChange={handleOnChange}
                    placeholder='Price'
                    name='price'
                />
                <input
                    type='number'
                    className='border'
                    value={form.quantity}
                    onChange={handleOnChange}
                    placeholder='Quantity'
                    name='quantity'
                />
                <select
                    className='border'
                    name='categoryId'
                    onChange={handleOnChange}
                    required
                    value={form.categoryId}
                >
                    <option value="" disabled>Please Select</option>
                    {categories.length > 0 ? (
                        categories.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.name}
                            </option>
                        ))
                    ) : (
                        <option value="">ไม่มีหมวดหมู่</option>
                    )}
                </select>

                <hr />
                <Uploadfile form={form} setForm={setForm} />
                <button type="submit" className='bg-blue-500 text-white p-2 mt-2 rounded-md'>
                    แก้ไขสินค้า
                </button>
            </form>
        </div>
    )
}

export default FormEditProduct
