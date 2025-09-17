// rafce
import React, { useState, useEffect } from 'react'
import { createCategory, removeCategory } from '../../api/Category'
import useEcomStore from '../../store/ecom-store'
import { toast } from 'react-toastify'

const FormCategoryUser = () => {
    const token = useEcomStore((state) => state.token)
    const [name, setName] = useState('')
    const categories = useEcomStore((state) => state.categories)
    const getCategory = useEcomStore((state) => state.getCategory)

    useEffect(() => {
        getCategory(token)
    }, [token])

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!name) return toast.warning('กรุณากรอกชื่อหมวดหมู่')

        try {
            const res = await createCategory(token, { name })
            toast.success(`เพิ่มหมวดหมู่ ${res.data.name} สำเร็จ`)
            setName('')
            getCategory(token)
        } catch (err) {
            console.error(err)
            toast.error('เกิดข้อผิดพลาดในการเพิ่มหมวดหมู่')
        }
    }

    const handleRemove = async (id) => {
        if (!window.confirm('ต้องการลบหมวดหมู่นี้ใช่หรือไม่?')) return
        try {
            const res = await removeCategory(token, id)
            toast.success(`ลบหมวดหมู่ ${res.data.name} สำเร็จ`)
            getCategory(token)
        } catch (err) {
            console.error(err)
            toast.error('เกิดข้อผิดพลาดในการลบหมวดหมู่')
        }
    }

    return (
        <div className='container mx-auto p-4 bg-white shadow-md'>
            <h1 className='text-lg font-semibold mb-4'>จัดการหมวดหมู่ (ผู้ใช้)</h1>

            <form className='flex gap-2 mb-4' onSubmit={handleSubmit}>
                <input
                    type='text'
                    className='border p-1 flex-1'
                    placeholder='ชื่อหมวดหมู่'
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                <button
                    type='submit'
                    className='bg-blue-500 text-white px-4 rounded-md hover:bg-blue-600'
                >
                    เพิ่มหมวดหมู่
                </button>
            </form>

            <ul className='list-none'>
                {categories.map((item, index) => (
                    <li key={index} className='flex justify-between items-center mb-2'>
                        <span>{item.name}</span>
                        <button
                            className='bg-red-500 text-white px-2 py-1 rounded-md hover:bg-red-600'
                            onClick={() => handleRemove(item.id)}
                        >
                            ลบ
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default FormCategoryUser
