import axios from "axios";

export const createProduct = async (token, form) => {
  // code body
  return axios.post("http://localhost:5001/api/product", form, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const listProduct = async (count = 20) => {
  // code body
  return axios.get("http://localhost:5001/api/products/" + count);
};

export const readProduct = async (token, id) => {
  // code body
  return axios.get("http://localhost:5001/api/product/" + id, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
export const deleteProduct = async (token, id) => {
  // code body
  return axios.delete("http://localhost:5001/api/product/" + id, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const updateProduct = async (token, id, form) => {
  // code body
  return axios.put("http://localhost:5001/api/product/" + id, form, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};



export const uploadFiles = async (token, form) => {
  // code
  // console.log('form api frontent', form)
  return axios.post(
    "http://localhost:5001/api/images",
    {
      image: form,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
};

export const removeFiles = async (token, public_id) => {
  // code
  // console.log('form api frontent', form)
  return axios.post(
    "http://localhost:5001/api/removeimages",
    {
      public_id,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
};

export const searchFilters = async (arg) => {
  // code body
  return axios.post("http://localhost:5001/api/search/filters", arg);
};

export const listProductBy = async (sort, order, limit) => {
  // code body
  return axios.post("http://localhost:5001/api/productby", {
    sort,
    order,
    limit,
  });
};


// api/product.jsx

// api/product.jsx


// ดึงสินค้าที่โพสโดยผู้ใช้นี้
export const getProductsByOwner = async (token) => {
  try {
    const res = await axios.get(`${import.meta.env.VITE_API_URL}/product/owner`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    // ✅ return array โดยตรง
    return res.data; 
  } catch (err) {
    console.error("Error fetching products by owner:", err);
    return [];
  }
};


export const updateProductByOwner = async (token, id, data) =>
  await axios.put(`${import.meta.env.VITE_API}/product/${id}`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });

