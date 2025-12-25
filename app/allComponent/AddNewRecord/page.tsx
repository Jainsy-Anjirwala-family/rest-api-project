"use client";
import { Button } from "primereact/button";
import { useEffect, useState } from "react";
import { fetchAllRecord, saveAllRecord} from "../../ApiServiceList/allRestApi";
import { InputText } from "primereact/inputtext";
import _ from 'underscore';
import toast from "react-hot-toast";
import { ProgressSpinner } from "primereact/progressspinner";

export default function AddRecordPage() {
  // const [loading, setLoading] = useState({
  //   'addLoading': false,
  //   'saveLoading': false,
  // });
    function createDataSource(event?:any) { 
        switch (event.eventType) {
            case 'addNewColumn':
              setResponseData({
                ...responseData,
                'addLoading': true,
              });
              const obj:any = {
                  'index': responseData.dataSrc.length + 1,
                  'name': '',
                  'email': '',
                  'validationMsg': '',
                  'Action': true,
                }
              setResponseData((prev:any) => ({
                ...prev,
                dataSrc: [...prev.dataSrc, obj], // create new array
              }));
              setResponseData({
                ...responseData,
                'addLoading': false,
              });
            break;
            case 'deleteBtnForData':
              const filterData = event?.eventData?.length === 1 ? [] :
                event?.eventData?.filter((item:any) => item?.index !== event?.currentVal?.index);
              setResponseData({
                    ...responseData,
                    dataSrc: filterData?.length > 0 ? filterData.map((item:any, index:number) => { 
                        return { ...item, index: index + 1 };
                    }) : [],
                })
            break;
            case 'saveBtnForData':
              setResponseData({
                ...responseData,
                'saveLoading': true,
              })
              const details = event.eventData.map((item:any)=>{
                item['validationMsg'] = '';
                console.log('item.email',item.email)
                console.log('condorion',[undefined,null,""].includes(item.name) ? true : ['http','https'].includes(item.name.toString().toLowerCase()))
                const nameVal = ([undefined,null,""].includes(item.name)) ? 'Enter User Name' : ((item.name.toString().toLowerCase().includes('http://')) || (item.name.toString().toLowerCase().includes('https://')))  ? 'Invalid User Name' :  '';
                const emailVal = ([undefined,null,"",'http','https'].includes(item.email)) ? 'Enter Email Id' : ((!item.email.includes('@')) || (!item.email.includes('.'))) ? 'Invalid Email' : '' ;
                const AlreadyExist = _.find(responseData.backUpDataSrc, function(obj:any) { return item.email && obj.email && obj.name && item.name && obj.email.toString().toLowerCase() === item.email.toString().toLowerCase() && obj.name.toString().toLowerCase() === item.name.toString().toLowerCase(); }) ?
                 'Record Already Exists' : '';
                item['validationMsg'] = `${nameVal}${emailVal && nameVal ? ','+emailVal: emailVal ? emailVal : ''}${AlreadyExist && (emailVal || nameVal) ? ','+AlreadyExist : AlreadyExist ? AlreadyExist : ''}`.trim(); 
                item['redTextClass'] = item.validationMsg ? 'font-color-val-red' : ''; 
                return item;
              })
              setResponseData({
                    ...responseData,
                    dataSrc: details,
                });
              details.filter((item:any) => ![undefined, null,""].includes(item.validationMsg)).length > 0 ? 
              setResponseData({
                ...responseData,
                'saveLoading': false,
              }) :
              createDataSource({'eventType': 'saveAllData', 'eventData': details});
            break;
            case 'EmptyArrList':
              console.log('EmptyArrList event',event);
              event?.msg === 'success' ?
                setResponseData({
                    ...responseData,
                    dataSrc: [],
                }): null;
              event?.msg === 'success' ?
              toast.success("Records Saved Successfully!"): 
              toast.error("Failed to Save Records!");
              setResponseData({
                ...responseData,
                'saveLoading': false,
              });
              setTimeout(() => {toast.dismiss();}, 1000);
            break;
            case 'saveAllData':
              const payload = {
                'users': event.eventData.map((item:any)=>{ return {name: item.name.toString().trim(), email: item.email.toString().trim()}  })
              }
              saveAllRecord(payload).then((res:any)=>{ res?.msgCode && res?.msgCode?.toString().includes('200') ? 
                createDataSource({'eventType': 'EmptyArrList', 'msg': 'success'}) : 
                createDataSource({'eventType': 'EmptyArrList', 'msg': 'error'});}, 
                (error:any)=>{createDataSource({'eventType': 'EmptyArrList', 'msg': 'error'});});
              console.log('saveAllData',event);
            break;
            case 'storeBackupData':
                event?.eventData?.data?.length > 0 ?
                setResponseData({
                    ...responseData,
                    backUpDataSrc: event.eventData.data.map((item:any, index:number) => { 
                        return { ...item, index: index + 1 };
                    }),
                  'loading': false,
                  'notRecordFound': false
                }): null;
            break;
        }
    }
     const columns = [
            { field: "index", header: "ID", typeOfCol: 'text', className: 'w-per-10' },
            { field: "name", header: "Name", typeOfCol: 'editable', className: 'w-per-30' },
            { field: "email", header: "Email", typeOfCol: 'editable', className: 'w-per-30' },
            { field: "validationMsg", header: "validation", typeOfCol: 'text', className: 'w-per-20' },
            { field: "Action", header: "Action", typeOfCol: 'deletIcon', className: 'w-per-15' },
        ];
    const [responseData, setResponseData] = useState({
        dataSrc: [],
        backUpDataSrc: [],
        'addLoading': false,
        'saveLoading': false,
        'loading': false,
        'notRecordFound': false
    });
    useEffect(() => {
      setResponseData({
        ...responseData,
        'loading': true,
      });
        fetchAllRecord().then((res: any) =>{res?.data?.length > 0 ? createDataSource({'eventType': 'storeBackupData','eventData': res}) : 
        setResponseData({...responseData,backUpDataSrc: [],'loading': false, 'notRecordFound': true});}, 
        (error: any) => {setResponseData({...responseData,backUpDataSrc: [],'loading': false, 'notRecordFound': true}) });
    }, [ ]);
    
  return (
    <div className="bg-sys-img-style">
        <Button label="Add" icon="pi pi-plus" loading={responseData.addLoading}  className="border-radius-px-10 marg-per-l-2 marg-per-t-2" onClick={() => createDataSource({'eventType': 'addNewColumn'})  } />
          {responseData?.dataSrc?.length > 0 ? (
              <Button label="save" icon="pi pi-save"  loading={responseData.saveLoading} className="border-radius-px-10 marg-per-l-2 marg-per-t-2" onClick={() => createDataSource({'eventType': 'saveBtnForData','eventData': responseData?.dataSrc})  } />
          ) : null}
            {responseData?.dataSrc?.length > 0 ? (  
              <table className="marg-per-l-2 marg-per-t-2 w-per-90 bg-color-lightblue">
                <thead>
                  <tr>
                    {columns.map((col) => (
                      <th className={`${col.className} border-color-blackpadd-per-5 border-all-px-2 padd-per-t-1 padd-per-b-1 `} key={col.field}>
                        <span className="marg-per-l-5">
                        {col.header}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {responseData.dataSrc.map((row:any, rowIndex:number) => (
                    <tr key={rowIndex}>
                      {columns.map((col) => (
                        <td key={col.field} className="border-color-blackpadd-per-5 border-all-px-2">
                          {col.typeOfCol === 'editable' ? (
                            <InputText className="marg-per-l-5 marg-per-t-2 marg-per-b-2 w-per-80"
                              value={row[col.field]}
                              onChange={(e) => {
                                setResponseData((prev:any) => {{
                                  const updatedDataSrc = prev.dataSrc.map((item:any, idx:number) => {
                                    if (idx === rowIndex) { 
                                      return { ...item, [col.field]: e.target.value };
                                    }
                                    return item;
                                  });
                                  return { ...prev, dataSrc: updatedDataSrc };
                                }});
                                createDataSource({'eventType': 'updateInputText', 'eventData': e})
                              }}
                            />
                          ) : col?.typeOfCol === 'deletIcon' ? (
                            <Button icon="pi pi-trash" 
                            className="p-button-danger border-radius-px-10 marg-per-l-5 marg-per-t-2 marg-per-b-2" onClick={()=> createDataSource({'eventType': 'deleteBtnForData','eventData': responseData?.dataSrc, 'currentVal': row})} />
                          ): (
                          <span className={`marg-per-l-5 marg-per-t-2 marg-per-b-2 ${col.field === 'validationMsg' ? row['redTextClass'] : ''}`}>
                            {row[col.field]}
                          </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>): responseData.loading ? (
              <div className="marg-per-r-45 marg-per-l-45">
                <ProgressSpinner
                    style={{ width: "100px", height: "500px" }}
                    strokeWidth="4"
                    animationDuration=".5s"
                  />
              </div>
              ): null}
    </div>
  );
}