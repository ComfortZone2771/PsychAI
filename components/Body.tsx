import React, { useState } from 'react';

// Simple icon components
const SettingsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="3"></circle>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
  </svg>
);

const MoreHorizontalIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="1"></circle>
    <circle cx="19" cy="12" r="1"></circle>
    <circle cx="5" cy="12" r="1"></circle>
  </svg>
);

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

const LinkIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
  </svg>
);

const HeartIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
  </svg>
);

const TwitterIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
  </svg>
);

// Simple avatar component
const Avatar = ({ src, alt, size = 'sm' }: { src?: string; alt: string; size?: 'xs' | 'sm' | 'md' | 'lg' }) => {
  const sizeClasses = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12'
  };
  
  return (
    <div className={`rounded-full overflow-hidden ${sizeClasses[size]}`}>
      {src ? (
        <img src={src} alt={alt} className="w-full h-full object-cover" />
      ) : (
        <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-full" />
      )}
    </div>
  );
};

// Simple card component
const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white rounded-lg shadow border ${className}`}>
    {children}
  </div>
);

const CardHeader = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`border-b p-4 flex justify-between items-center ${className}`}>
    {children}
  </div>
);

const CardBody = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`p-4 ${className}`}>
    {children}
  </div>
);

const CardFooter = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`border-t p-4 flex ${className}`}>
    {children}
  </div>
);

// Simple button component
const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md',
  onClick,
  className = '',
  ariaLabel
}: { 
  children: React.ReactNode; 
  variant?: 'primary' | 'secondary' | 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
}) => {
  const variantClasses = {
    primary: 'bg-blue-500 hover:bg-blue-600 text-white',
    secondary: 'bg-gray-500 hover:bg-gray-600 text-white',
    light: 'bg-gray-100 hover:bg-gray-200 text-gray-800',
    dark: 'bg-gray-800 hover:bg-gray-900 text-white'
  };
  
  const sizeClasses = {
    sm: 'px-2 py-1 text-sm',
    md: 'px-4 py-2',
    lg: 'px-6 py-3 text-lg'
  };
  
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
};

// Simple dropdown component
const Dropdown = ({ children }: { children: React.ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="relative">
      <div onClick={() => setIsOpen(!isOpen)}>
        {children}
      </div>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10">
          <div className="py-1">
            <button className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left">
              Action
            </button>
            <button className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left">
              Another action
            </button>
            <button className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left">
              Something else here
            </button>
            <div className="border-t border-gray-100"></div>
            <button className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left">
              Separated link
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Simple badge component
const Badge = ({ children, variant = 'light' }: { children: React.ReactNode; variant?: 'light' | 'dark' | 'primary' }) => {
  const variantClasses = {
    light: 'bg-gray-100 text-gray-800',
    dark: 'bg-gray-800 text-white',
    primary: 'bg-blue-100 text-blue-800'
  };
  
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${variantClasses[variant]}`}>
      {children}
    </span>
  );
};

const Body = () => {
  return (
    <div className="profile-body py-6">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Profile Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Avatar alt="Kate Jones" />
                  <div>
                    <div className="font-medium text-gray-900">Kate Jones</div>
                    <div className="text-sm text-gray-500">Business Manager</div>
                  </div>
                </div>
                <Dropdown>
                  <Button variant="light" className="p-2" ariaLabel="Settings">
                    <SettingsIcon />
                  </Button>
                </Dropdown>
              </CardHeader>
              <CardBody>
                <div className="flex text-center">
                  <div className="flex-1 border-r">
                    <div>
                      <span className="block text-lg font-medium text-gray-900">154</span>
                      <span className="block text-xs text-gray-500 capitalize">photos</span>
                    </div>
                  </div>
                  <div className="flex-1 border-r">
                    <div>
                      <span className="block text-lg font-medium text-gray-900">65</span>
                      <span className="block text-xs text-gray-500 capitalize">followers</span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <div>
                      <span className="block text-lg font-medium text-gray-900">433</span>
                      <span className="block text-xs text-gray-500 capitalize">views</span>
                    </div>
                  </div>
                </div>
              </CardBody>
              <div className="px-4 py-3 space-y-2">
                <div className="flex items-center text-sm">
                  <span className="text-gray-500 mr-2">📍</span>
                  <span className="text-gray-500">Went to:</span>
                  <span className="ml-2">Oh, Canada</span>
                </div>
                <div className="flex items-center text-sm">
                  <span className="text-gray-500 mr-2">💼</span>
                  <span className="text-gray-500">Worked at:</span>
                  <span className="ml-2">Companey</span>
                </div>
                <div className="flex items-center text-sm">
                  <span className="text-gray-500 mr-2">🏠</span>
                  <span className="text-gray-500">Lives in:</span>
                  <span className="ml-2">San Francisco, CA</span>
                </div>
                <div className="flex items-center text-sm">
                  <span className="text-gray-500 mr-2">🌍</span>
                  <span className="text-gray-500">From:</span>
                  <span className="ml-2">Seattle, WA</span>
                </div>
              </div>
            </Card>
            
            {/* People You May Know */}
            <Card>
              <CardHeader>
                <h6 className="font-medium">You know these people?</h6>
                <Dropdown>
                  <Button variant="light" className="p-2" ariaLabel="More options">
                    <MoreHorizontalIcon />
                  </Button>
                </Dropdown>
              </CardHeader>
              <div className="divide-y">
                {[
                  { name: 'Evie Ono', company: 'Apple Inc', avatar: null },
                  { name: 'Clay Masse', company: 'Hencework.com', avatar: null },
                  { name: 'Madelyn Rascon', company: 'Godaddy.co.in', avatar: null },
                  { name: 'Mitsoku Heid', company: 'Flipkart', avatar: null },
                  { name: 'Eziquiel Merideth', company: 'Paypal', avatar: null },
                  { name: 'Johnie Metoyer', company: 'Robocon', avatar: null }
                ].map((person, index) => (
                  <div key={index} className="px-4 py-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Avatar src={person.avatar || undefined} alt={person.name} size="sm" />
                        <div>
                          <div className="font-medium text-gray-900">{person.name}</div>
                          <div className="text-xs text-gray-500">{person.company}</div>
                        </div>
                      </div>
                      <Button variant="light" size="sm" className="p-2" ariaLabel="Add friend">
                        <PlusIcon />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
            
            {/* Friends */}
            <Card>
              <CardHeader>
                <div className="flex items-center">
                  <h6 className="font-medium">Friends</h6>
                  <div className="ml-2">
                    <Badge variant="light">212</Badge>
                  </div>
                </div>
                <Button variant="light" size="sm">View all</Button>
              </CardHeader>
              <CardBody>
                <div className="grid grid-cols-4 gap-3">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div key={index} className="text-center">
                      <div className="mb-2">
                        <Avatar alt={`Friend ${index + 1}`} size="sm" />
                      </div>
                      <span className="text-xs text-gray-600 truncate block">Friend {index + 1}</span>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
            
            {/* Groups */}
            <Card>
              <CardHeader>
                <div className="flex items-center">
                  <h6 className="font-medium">Groups</h6>
                  <div className="ml-2">
                    <Badge variant="light">12</Badge>
                  </div>
                </div>
                <Button variant="light" size="sm">View all</Button>
              </CardHeader>
              <div className="divide-y">
                {[
                  { name: 'Landscape Group', members: '1.25K Members', avatar: null },
                  { name: 'Josh Groben Fanclub', members: '2M Members', avatar: null },
                  { name: 'UI/UX Lead', members: '8K Members', avatar: null },
                  { name: 'Design Yatra', members: '14K Members', avatar: null }
                ].map((group, index) => (
                  <div key={index} className="px-4 py-3">
                    <div className="flex items-center space-x-3">
                      <Avatar src={group.avatar || undefined} alt={group.name} size="sm" />
                      <div>
                        <div className="font-medium text-gray-900">{group.name}</div>
                        <div className="text-xs text-gray-500">{group.members}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
            
            {/* Links */}
            <Card>
              <CardHeader>
                <div className="flex items-center">
                  <h6 className="font-medium">Links</h6>
                  <div className="ml-2">
                    <Badge variant="light">5</Badge>
                  </div>
                </div>
                <Button variant="light" size="sm">View all</Button>
              </CardHeader>
              <div className="divide-y">
                {[
                  { name: 'Google', url: 'google.com', initial: 'G' },
                  { name: 'Improve Your Business', url: 'yahoo.com', initial: 'AR' },
                  { name: 'Cast The Cookware', url: 'yahoo.com', initial: 'PR' },
                  { name: 'The Universe Thought Sds', url: 'facebook.com', initial: 'PR' }
                ].map((link, index) => (
                  <div key={index} className="px-4 py-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                        <span className="text-xs font-medium text-blue-800">{link.initial}</span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{link.name}</div>
                        <div className="text-xs text-gray-500">{link.url}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
            
            {/* Twitter Card */}
            <Card className="bg-blue-500 text-white">
              <CardBody>
                <div className="text-center mb-4">
                  <div className="flex justify-center mb-3">
                    <TwitterIcon />
                  </div>
                  <div className="space-y-4">
                    <p className="text-sm">
                      Lorem ipsum dolor sit, amet consectetur adipisicing elit. A hic magni rem consectetur iure? 
                      Suscipit esse totam id sed! Nostrum.
                      <a href="#" className="text-blue-200 hover:underline">https://demo.de</a>
                      <span className="block mt-2 text-xs opacity-75">
                        <a href="#">Posted on Jan 9, 2022</a>
                      </span>
                    </p>
                    <p className="text-sm">
                      Lorem ipsum dolor sit amet consectetur, adipisicing elit. Rem, dicta!
                      Lorem ipsum dolor sit amet, consectetur adipisicing elit. Reiciendis natus molestias quas voluptas 
                      at atque doloremque odit doloribus tempora perferendis ratione dolorum ea eligendi enim est, 
                      culpa rerum quo sunt, ex tempore accusamus in assumenda fuga quibusdam!
                      <span className="block mt-2 text-xs opacity-75">
                        <a href="#">Posted on Jan 11, 2022</a>
                      </span>
                    </p>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
          
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Post 1 */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Avatar alt="Huma Therman" />
                  <div>
                    <div className="font-medium text-gray-900">Huma Therman</div>
                    <div className="text-sm text-gray-500">25 Min</div>
                  </div>
                </div>
                <Dropdown>
                  <Button variant="light" className="p-2" ariaLabel="More options">
                    <MoreHorizontalIcon />
                  </Button>
                </Dropdown>
              </CardHeader>
              <CardBody>
                <p className="mb-5 text-gray-700">
                  There was that time artists at Sequence opted to hand-Sharpie the lorem ipsum passage on a line 
                  of paper bags they designed for Chipotle.
                </p>
                <Card className="border">
                  <div className="relative">
                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-48" />
                    <Button variant="dark" className="absolute bottom-4 right-4 flex items-center space-x-2">
                      <LinkIcon />
                      <span>Website</span>
                    </Button>
                  </div>
                  <CardBody>
                    <h5 className="font-bold mb-2">Bacon chicken turducken spare ribs.</h5>
                    <p className="text-gray-600">
                      Of course, we'd be remiss not to include the veritable cadre of lorem ipsum knock offs featuring: 
                      Bacon Ipsum, Hipster Ipsum, Corporate Ipsum, Legal Ipsum.
                    </p>
                  </CardBody>
                </Card>
              </CardBody>
              <CardFooter className="justify-between">
                <div>
                  <button className="flex items-center space-x-1 text-red-500">
                    <HeartIcon />
                    <span>30K</span>
                  </button>
                </div>
                <div className="flex space-x-4">
                  <button className="text-gray-500 hover:text-gray-700">1K comments</button>
                  <button className="text-gray-500 hover:text-gray-700">12 shares</button>
                </div>
              </CardFooter>
            </Card>
            
            {/* Post 2 */}
            <div>
              <Card className="rounded-b-none">
                <CardHeader>
                  <div className="flex items-center space-x-3">
                    <Avatar alt="Johnie Metoyer" />
                    <div>
                      <div className="font-medium text-gray-900">Johnie Metoyer</div>
                      <div className="text-sm text-gray-500">03 hrs</div>
                    </div>
                  </div>
                  <Dropdown>
                    <Button variant="light" className="p-2" ariaLabel="More options">
                      <MoreHorizontalIcon />
                    </Button>
                  </Dropdown>
                </CardHeader>
                <CardBody>
                  <p className="mb-5 text-gray-700">
                    Not to mention, Cupcake Ipsum, Bob Ross Ipsum ("happy little clouds"), and the furry Cat Ipsum.
                  </p>
                  <div className="grid grid-cols-2 gap-2 h-48">
                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-full" />
                    <div className="grid grid-rows-2 gap-2">
                      <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-full" />
                      <div className="grid grid-cols-2 gap-2">
                        <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-full" />
                        <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-full" />
                      </div>
                    </div>
                  </div>
                </CardBody>
                <CardFooter className="justify-between">
                  <div>
                    <button className="flex items-center space-x-1 text-red-500">
                      <HeartIcon />
                      <span>30K</span>
                    </button>
                  </div>
                  <div className="flex space-x-4">
                    <button className="text-gray-500 hover:text-gray-700">1K comments</button>
                    <button className="text-gray-500 hover:text-gray-700">12 shares</button>
                  </div>
                </CardFooter>
              </Card>
              <Card className="border-t-0 rounded-t-none">
                <CardBody>
                  <Button variant="light" className="w-full mb-4">Hide comments</Button>
                  <div className="space-y-4">
                    <div className="flex space-x-3">
                      <Avatar src={undefined} alt="Martin Luther" size="xs" />
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">Martin Luther</div>
                        <p className="text-gray-600 text-sm">
                          From there, you can run truffle compile, truffle migrate and truffle test to compile your contracts, 
                          deploy those contracts to the network, and run their associated unit tests.
                        </p>
                        <div className="flex items-center space-x-2 mt-2 text-xs text-gray-500">
                          <span>3 hours ago</span>
                          <span>●</span>
                          <button className="text-blue-500 hover:underline">Reply</button>
                          <span>●</span>
                          <button className="text-blue-500 hover:underline">Like</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardBody>
                <CardFooter>
                  <div className="flex space-x-3 w-full">
                    <Avatar src={undefined} alt="Current User" size="xs" />
                    <div className="flex-1">
                      <textarea 
                        className="w-full border-0 bg-transparent p-2 focus:outline-none focus:ring-0" 
                        placeholder="Leave a comment..."
                        rows={1}
                      />
                    </div>
                  </div>
                </CardFooter>
              </Card>
            </div>
            
            {/* Post 3 */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Avatar alt="Mitsoku Heid" />
                  <div>
                    <div className="font-medium text-gray-900">Mitsoku Heid</div>
                    <div className="text-sm text-gray-500">11 hrs</div>
                  </div>
                </div>
                <Dropdown>
                  <Button variant="light" className="p-2" ariaLabel="More options">
                    <MoreHorizontalIcon />
                  </Button>
                </Dropdown>
              </CardHeader>
              <CardBody>
                <p className="mb-5 text-gray-700">
                  There was that time artists at Sequence opted to hand-Sharpie the lorem ipsum passage on a line 
                  of paper bags they designed for Chipotle.
                </p>
                <div className="relative">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-64" />
                  <button className="absolute inset-0 flex items-center justify-center" aria-label="Play video">
                    <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center">
                      <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </button>
                </div>
              </CardBody>
              <CardFooter className="justify-between">
                <div>
                  <button className="flex items-center space-x-1 text-red-500">
                    <HeartIcon />
                    <span>30K</span>
                  </button>
                </div>
                <div className="flex space-x-4">
                  <button className="text-gray-500 hover:text-gray-700">1K comments</button>
                  <button className="text-gray-500 hover:text-gray-700">12 shares</button>
                </div>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Body;