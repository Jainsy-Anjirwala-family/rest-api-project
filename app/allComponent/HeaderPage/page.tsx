
"use client";
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { usePathname, useRouter } from "next/navigation";
import AddRecordPage from "../AddNewRecord/page";
import EditRecordPage from "../EditNewRecord/page";
import DeleteRecordPage from "../DeleteNewRecord/page";
import ShowAllRecord from "../ShowAllRecord/page";
export default function HeaderPage() {
    const router = useRouter();
    useEffect(() => {
        const pathname = window.location.pathname;
        console.log('pathname',pathname);
        // Compute updated nav list based on pathname
        const updated = navList.map((item:any) => ({ ...item, isActive: item.href === pathname }));
        console.log('updated',updated);
        const activePageDetails = updated.find((item:any) => item.isActive) || { name: "Add", href: "/", isActive: true, element: <AddRecordPage />  };
        setActivePage(activePageDetails.name);
        setActiveComponent(activePageDetails.element);
        setNavList(updated);
    }, [ router]);
    const [activePage, setActivePage] = useState("");
    const [navList, setNavList] = useState([
        { name: "Show", href: "/", isActive: false, element: <ShowAllRecord /> },
        { name: "Add", href: "/add", isActive: false, element:  <AddRecordPage /> },
        { name: "Edit", href: "/edit", isActive: false,  element: <EditRecordPage />  },
        { name: "Delete", href: "/delete", isActive: false, element: <DeleteRecordPage />  },
    ]);
    const [ActiveComponent, setActiveComponent] = useState("");
    return (
    <div className="col-md-12 col-sm-12 col-xs-12 col-lg-12">
            <ul className="nav nav-underline padd-per-l-4 bg-color-black text-colors-white padd-per-b-1">
              {navList.map((item, index) => (
                <li key={index} className="nav-item ">
                    <button key={item.name} onClick={() => {router.push(item.href); }}
                      className={`nav-link text-colors-white ${item.name && item.name === activePage ? 'active' : ''}`}
                      style={{ fontWeight: activePage === item.name ? "bold" : "normal", marginRight: "1rem" }}>
                      {item.name}
                    </button>
                </li>
              ))}
            </ul>
       <main>
        {ActiveComponent}
      </main>
    </div>
  );
}